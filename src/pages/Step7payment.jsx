import { useEffect, useState } from 'react'
import { useForm } from '../hooks/FormContext'
import { createPaymentOrder, verifyPayment, getPublicFee } from '../api'
import { SuccessModal } from './Successtoast'
import styles from './Step7Payment.module.css'

const FEATURES = [
  'Profile activated within 24 hours of payment',
  'Dedicated personal consultant assigned to you',
  'Resume verification and authentication stamp',
  'Access to all active job openings for 6 months',
  'Free resume improvement and interview guidance',
  'Payment receipt and registration confirmation',
]

// Loads the Razorpay checkout.js script once and caches the promise
let razorpayScriptPromise = null
function loadRazorpayScript() {
  if (razorpayScriptPromise) return razorpayScriptPromise
  razorpayScriptPromise = new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
  return razorpayScriptPromise
}

export default function Step7Payment() {
  const { data, prev, applicationId } = useForm()
  const [timeLeft, setTimeLeft] = useState(29 * 60 + 59)
  const [paying, setPaying] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [paymentDone, setPaymentDone] = useState(false)
  const [fee, setFee] = useState(null) // 🆕 NEW — { paise, rupees }

  // 🆕 NEW — fetch current price set by admin
  useEffect(() => {
    getPublicFee()
      .then((res) => setFee(res.fee))
      .catch(() => setFee({ paise: 49900, rupees: 499 })) // fallback if API fails
  }, [])

  // Countdown timer
  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft(s => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const secs = String(timeLeft % 60).padStart(2, '0')

  const handlePay = async () => {
    setPaymentError('')

    if (!applicationId) {
      setPaymentError('Application not found. Please go back and resubmit your application.')
      return
    }

    setPaying(true)
    try {
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        throw new Error('Failed to load payment gateway. Check your internet connection.')
      }

      const { order, key, prefill } = await createPaymentOrder(applicationId)

      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: 'StaffZeal',
        description: 'One-Time Document Verification Fee',
        order_id: order.id,
        prefill: {
          name: prefill.name,
          email: prefill.email,
          contact: prefill.contact,
        },
        theme: { color: '#1E1B4B' },
        handler: async function (response) {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              applicationId,
            })
            setPaymentDone(true)
          } catch (err) {
            setPaymentError(err.message || 'Payment verification failed. Contact support if money was deducted.')
          } finally {
            setPaying(false)
          }
        },
        modal: {
          ondismiss: function () {
            setPaying(false)
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', function (response) {
        setPaymentError(response.error?.description || 'Payment failed. Please try again.')
        setPaying(false)
      })
      rzp.open()
    } catch (err) {
      setPaymentError(err.message || 'Could not start payment. Please try again.')
      setPaying(false)
    }
  }

  return (
    <div className={styles.page}>

      {paymentDone && (
        <SuccessModal
          title="All Done! 🎉"
          message="Your application and payment have both been submitted successfully. Our team has received your details and a dedicated consultant will reach out to you within 24 hours."
          email={data.email}
          closeLabel="Got it"
          onClose={() => setPaymentDone(false)}
        />
      )}

      <div className={styles.wrap}>

        {/* Payment card */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>Complete Document Verification</div>
          <div className={styles.cardSub}>
            A one-time fee activates your profile and assigns you a personal placement consultant.
          </div>

          <div className={styles.payBox}>
            <div className={styles.payLabel}>One-Time Document Verification Fee</div>
            <div className={styles.payAmount}>
              <span className={styles.payCurrency}>₹</span>
              {/* 🆕 CHANGED — was hardcoded "499", now dynamic from backend */}
              <span className={styles.payNum}>{fee ? fee.rupees : '—'}</span>
              <span className={styles.payPeriod}>One-time · Non-refundable · Profile valid 6 months</span>
            </div>
            <div className={styles.payDivider} />
            <div className={styles.payFeatures}>
              {FEATURES.map(f => (
                <div key={f} className={styles.payFeature}>
                  <div className={styles.payCheck}>✓</div>
                  <span>{f}</span>
                </div>
              ))}
            </div>

            {paymentDone ? (
              <div className={styles.payBtnDone}>
                ✅ Payment Successful — Profile Activated!
              </div>
            ) : (
              <button
                type="button"
                className={styles.payBtn}
                onClick={handlePay}
                disabled={paying || !fee}
              >
                {/* 🆕 CHANGED — button label now shows live price, disabled until fee loads */}
                {paying ? '⏳ Processing…' : `💳 Pay ₹${fee ? fee.rupees : '...'} Now & Activate Profile`}
              </button>
            )}

            {paymentError && (
              <div className={styles.payErr}>⚠️ {paymentError}</div>
            )}

            <div className={styles.payNote}>
              You will be redirected to Razorpay's secure payment gateway. After successful payment, your profile will be activated within 24 hours and a consultant will call you.
            </div>
            <div className={styles.payMethods}>
              {['UPI', 'PhonePe', 'Google Pay', 'Debit Card', 'Credit Card', 'Net Banking'].map(m => (
                <span key={m} className={styles.payBadge}>{m}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Timer card */}
        <div className={styles.sideCard}>
          <div className={styles.sideTitle}>⏱️ Complete Payment Now</div>
          <div className={styles.timerBox}>
            <div className={styles.timerLabel}>Your slot is reserved for</div>
            <div className={styles.timerDials}>
              <div className={styles.timerUnit}>
                <div className={styles.timerNum}>{mins}</div>
                <div className={styles.timerSub}>Min</div>
              </div>
              <div className={styles.timerColon}>:</div>
              <div className={styles.timerUnit}>
                <div className={styles.timerNum}>{secs}</div>
                <div className={styles.timerSub}>Sec</div>
              </div>
            </div>
          </div>
          <p className={styles.timerNote}>
            Your application is saved for 30 minutes. Complete payment to activate your profile and lock your spot.
          </p>
        </div>

        {/* Help card */}
        <div className={styles.sideCard}>
          <div className={styles.sideTitle}>💬 Need Help?</div>
          <div className={styles.helpList}>
            <a href="https://wa.me/919264223793" className={styles.helpItem} target="_blank" rel="noreferrer">
              💬 WhatsApp Us Now
            </a>
            <a href="tel:+919264223793" className={styles.helpItem}>
              📞 Call: +91 92642 23793
            </a>
            <a href="mailto:info@staffzeal.in" className={styles.helpItem}>
              ✉️ Email: info@staffzeal.in
            </a>
          </div>
        </div>

        {/* Back button */}
        <button className={styles.backBtn} onClick={prev} type="button">
          ← Go Back &amp; Edit Application
        </button>

      </div>
    </div>
  )
}