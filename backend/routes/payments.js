const express = require('express')
const router = express.Router()

const {
  createOrder,
  verifyPayment,
  handleWebhook,
  getPaymentStatus,
} = require('../Controller/Paymentcontroller')

// POST /api/payments/create-order — body: { applicationId }
router.post('/create-order', createOrder)

// POST /api/payments/verify — verifies signature after checkout success
router.post('/verify', verifyPayment)

// POST /api/payments/webhook — Razorpay server webhook (raw body parsed in server.js)
router.post('/webhook', handleWebhook)

// GET /api/payments/status/:applicationId
router.get('/status/:applicationId', getPaymentStatus)

module.exports = router