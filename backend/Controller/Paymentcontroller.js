const crypto = require('crypto')
const { v4: uuidv4 } = require('uuid')
const razorpay = require('../config/razorpay')
const { pool } = require('../config/db')
const { sendPaymentConfirmationEmails } = require('../services/emailService')
const { getApplicationFeePaise } = require('../models/settingsModel')   // 🆕 NEW IMPORT

/**
 * POST /api/payments/create-order
 * Body: { applicationId }
 * Creates a Razorpay order for the verification fee and stores it in `payments`.
 */
async function createOrder(req, res) {
  try {
    const { applicationId } = req.body

    if (!applicationId) {
      return res.status(400).json({ success: false, message: 'applicationId is required' })
    }

    // Confirm application exists
    const [appRows] = await pool.query('SELECT id, fname, email, phone FROM applications WHERE id = ?', [applicationId])
    if (appRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found' })
    }
    const application = appRows[0]

    const receipt = `rcpt_${Date.now()}`

    // 🆕 CHANGED: fetch the current fee set by admin instead of a fixed constant
    const feePaise = await getApplicationFeePaise()

    // Create order on Razorpay
    const order = await razorpay.orders.create({
      amount: feePaise,                 // 🆕 was: FEE_PAISE
      currency: 'INR',
      receipt,
      notes: {
        applicationId,
        candidateName: `${application.fname}`,
        candidateEmail: application.email,
      },
    })

    // Store payment record
    const paymentId = uuidv4()
    await pool.query(
      `INSERT INTO payments (id, application_id, razorpay_order_id, amount_paise, currency, status, receipt)
       VALUES (?, ?, ?, ?, 'INR', 'created', ?)`,
      [paymentId, applicationId, order.id, feePaise, receipt]   // 🆕 was: FEE_PAISE
    )

    // Mark application as payment_pending
    await pool.query(`UPDATE applications SET status = 'payment_pending' WHERE id = ?`, [applicationId])

    return res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      key: process.env.RAZORPAY_KEY_ID, // public key for frontend checkout
      prefill: {
        name: application.fname,
        email: application.email,
        contact: application.phone,
      },
    })
  } catch (err) {
    console.error('createOrder error:', err)
    return res.status(500).json({ success: false, message: 'Failed to create payment order', error: err.message })
  }
}

/**
 * POST /api/payments/verify
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature, applicationId }
 * Verifies the payment signature (CRITICAL — never trust the client without this).
 */
async function verifyPayment(req, res) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, applicationId } = req.body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment verification fields' })
    }

    // Recompute signature using HMAC SHA256
    const body = `${razorpay_order_id}|${razorpay_payment_id}`
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex')

    const isValid = expectedSignature === razorpay_signature

    if (!isValid) {
      // Mark as failed
      await pool.query(
        `UPDATE payments SET status = 'failed', failure_reason = 'Signature mismatch'
         WHERE razorpay_order_id = ?`,
        [razorpay_order_id]
      )
      return res.status(400).json({ success: false, message: 'Payment verification failed — invalid signature' })
    }

    // Fetch payment details from Razorpay for extra info (method, etc.)
    let method = null
    try {
      const paymentDetails = await razorpay.payments.fetch(razorpay_payment_id)
      method = paymentDetails.method
    } catch (e) {
      console.warn('Could not fetch payment method detail:', e.message)
    }

    // Update payment record
    await pool.query(
      `UPDATE payments
       SET razorpay_payment_id = ?, razorpay_signature = ?, status = 'paid', method = ?
       WHERE razorpay_order_id = ?`,
      [razorpay_payment_id, razorpay_signature, method, razorpay_order_id]
    )

    // Update application status
    if (applicationId) {
      await pool.query(`UPDATE applications SET status = 'paid' WHERE id = ?`, [applicationId])
    }

    // Fire-and-forget confirmation emails — don't block the response on email sending
    sendConfirmationEmailsFor(applicationId, razorpay_order_id).catch(err =>
      console.error('Background email send failed:', err.message)
    )

    return res.json({
      success: true,
      message: 'Payment verified successfully',
      paymentId: razorpay_payment_id,
    })
  } catch (err) {
    console.error('verifyPayment error:', err)
    return res.status(500).json({ success: false, message: 'Payment verification error', error: err.message })
  }
}

/**
 * Helper — looks up the full application + payment rows and sends the
 * post-payment confirmation emails. Used by both /verify and the webhook.
 */
async function sendConfirmationEmailsFor(applicationId, razorpayOrderId) {
  if (!applicationId) return
  const [appRows] = await pool.query('SELECT * FROM applications WHERE id = ?', [applicationId])
  const [payRows] = await pool.query(
    'SELECT * FROM payments WHERE razorpay_order_id = ? ORDER BY created_at DESC LIMIT 1',
    [razorpayOrderId]
  )
  if (appRows.length === 0 || payRows.length === 0) return
  await sendPaymentConfirmationEmails(appRows[0], payRows[0])
}

/**
 * POST /api/payments/webhook
 * Razorpay server-to-server webhook (configure URL in Razorpay Dashboard → Webhooks).
 * This is a SECOND layer of safety in case the client never calls /verify
 * (e.g. browser closed right after payment).
 */
async function handleWebhook(req, res) {
  try {
    const webhookSignature = req.headers['x-razorpay-signature']
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET

    if (webhookSecret) {
      const expected = crypto
        .createHmac('sha256', webhookSecret)
        .update(req.rawBody) // raw body required — see server.js for capture
        .digest('hex')

      if (expected !== webhookSignature) {
        console.warn('⚠️ Webhook signature mismatch — ignoring event')
        return res.status(400).json({ success: false })
      }
    }

    const event = req.body.event
    const payload = req.body.payload

    // Log every webhook event for audit
    await pool.query(
      `INSERT INTO webhook_logs (event_type, payload) VALUES (?, ?)`,
      [event, JSON.stringify(req.body)]
    )

    if (event === 'payment.captured') {
      const payment = payload.payment.entity
      await pool.query(
        `UPDATE payments SET status = 'paid', razorpay_payment_id = ?, method = ?
         WHERE razorpay_order_id = ?`,
        [payment.id, payment.method, payment.order_id]
      )

      const [rows] = await pool.query(
        'SELECT application_id FROM payments WHERE razorpay_order_id = ?',
        [payment.order_id]
      )
      if (rows.length) {
        await pool.query(`UPDATE applications SET status = 'paid' WHERE id = ?`, [rows[0].application_id])
        sendConfirmationEmailsFor(rows[0].application_id, payment.order_id).catch(err =>
          console.error('Webhook email send failed:', err.message)
        )
      }
    }

    if (event === 'payment.failed') {
      const payment = payload.payment.entity
      await pool.query(
        `UPDATE payments SET status = 'failed', failure_reason = ? WHERE razorpay_order_id = ?`,
        [payment.error_description || 'Unknown failure', payment.order_id]
      )
    }

    return res.status(200).json({ success: true })
  } catch (err) {
    console.error('handleWebhook error:', err)
    return res.status(500).json({ success: false })
  }
}

/**
 * GET /api/payments/status/:applicationId
 * Used by frontend to poll/check current payment status.
 */
async function getPaymentStatus(req, res) {
  try {
    const { applicationId } = req.params
    const [rows] = await pool.query(
      `SELECT status, amount_paise, method, created_at, updated_at
       FROM payments WHERE application_id = ? ORDER BY created_at DESC LIMIT 1`,
      [applicationId]
    )

    if (rows.length === 0) {
      return res.json({ success: true, status: 'not_initiated' })
    }

    return res.json({ success: true, ...rows[0] })
  } catch (err) {
    console.error('getPaymentStatus error:', err)
    return res.status(500).json({ success: false, message: 'Failed to fetch payment status' })
  }
}

module.exports = {
  createOrder,
  verifyPayment,
  handleWebhook,
  getPaymentStatus,
}