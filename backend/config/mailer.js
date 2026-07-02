require('dotenv').config()
const nodemailer = require('nodemailer')

let transporter = null

function getTransporter() {
  if (transporter) return transporter

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️  SMTP credentials not set in .env — emails will not be sent.')
    return null
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for port 465, false for 587
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  return transporter
}

// Verify connection once at startup (non-blocking — just logs the result)
async function verifyMailer() {
  const t = getTransporter()
  if (!t) return
  try {
    await t.verify()
    console.log('✅ SMTP mailer connected successfully')
  } catch (err) {
    console.error('❌ SMTP mailer connection failed:', err.message)
  }
}

module.exports = { getTransporter, verifyMailer }