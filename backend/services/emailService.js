const { getTransporter } = require('../config/mailer')

const BRAND = {
  name: 'StaffZeal',
  color: '#1E1B4B',
  amber: '#F59E0B',
  logoText: 'StaffZeal',
}

function formatCtc(paise) {
  if (!paise) return '—'
  const l = paise / 100000
  if (l >= 10) return `₹${(l / 10).toFixed(1)} Cr / yr`
  return `₹${l % 1 === 0 ? l : l.toFixed(1)} L / yr`
}

function formatMoney(paise) {
  return `₹${(paise / 100).toLocaleString('en-IN')}`
}

function row(label, value) {
  if (!value) return ''
  return `
    <tr>
      <td style="padding:8px 0;font-size:12.5px;color:#64748B;font-weight:600;text-transform:uppercase;letter-spacing:.04em;width:42%;vertical-align:top;">${label}</td>
      <td style="padding:8px 0;font-size:14px;color:#0F172A;font-weight:500;">${value}</td>
    </tr>`
}

/**
 * Builds the full HTML email sent to the CANDIDATE after successful payment.
 */
function buildCandidateEmail(application, payment) {
  const fullName = `${application.fname} ${application.lname}`.trim()
  const skills = safeArray(application.skills)
  const industries = safeArray(application.industries)

  return `
  <div style="font-family:'Segoe UI',Helvetica,Arial,sans-serif;background:#F8FAFC;padding:32px 16px;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">

      <!-- Header -->
      <div style="background:linear-gradient(135deg,${BRAND.color} 0%,#312E81 100%);padding:32px;text-align:center;">
        <div style="font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.02em;">
          Staff<span style="color:${BRAND.amber}">Zeal</span>
        </div>
        <div style="margin-top:14px;font-size:40px;">✅</div>
        <div style="margin-top:10px;font-size:19px;font-weight:700;color:#fff;">Payment Successful!</div>
        <div style="margin-top:6px;font-size:13.5px;color:rgba(255,255,255,0.7);">Your profile is now active</div>
      </div>

      <!-- Body -->
      <div style="padding:28px 32px;">
        <p style="font-size:14.5px;color:#334155;line-height:1.7;margin:0 0 20px;">
          Hi <strong>${fullName}</strong>,<br/><br/>
          Thank you for completing your application and document verification payment.
          Your profile has been activated and a dedicated consultant will reach out to you within 24 hours.
          Below is a summary of the details you submitted, along with your payment receipt.
        </p>

        <!-- Payment Receipt -->
        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:18px 20px;margin-bottom:24px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${BRAND.amber};margin-bottom:12px;">
            💳 Payment Receipt
          </div>
          <table style="width:100%;border-collapse:collapse;">
            ${row('Amount Paid', `<strong>${formatMoney(payment.amount_paise)}</strong>`)}
            ${row('Payment ID', payment.razorpay_payment_id)}
            ${row('Payment Method', payment.method ? payment.method.toUpperCase() : '—')}
            ${row('Status', '<span style="color:#10B981;font-weight:700;">Paid ✓</span>')}
            ${row('Date', new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }))}
          </table>
        </div>

        <!-- Personal Info -->
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:18px 20px;margin-bottom:16px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${BRAND.amber};margin-bottom:12px;">👤 Personal Information</div>
          <table style="width:100%;border-collapse:collapse;">
            ${row('Full Name', fullName)}
            ${row('Phone', application.phone)}
            ${row('Email', application.email)}
            ${row('City', application.city)}
          </table>
        </div>

        <!-- Education -->
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:18px 20px;margin-bottom:16px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${BRAND.amber};margin-bottom:12px;">🎓 Education</div>
          <table style="width:100%;border-collapse:collapse;">
            ${row('Qualification', application.qualification)}
            ${row('College / University', application.college)}
            ${row('Passing Year', application.passyear)}
          </table>
        </div>

        <!-- Experience -->
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:18px 20px;margin-bottom:16px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${BRAND.amber};margin-bottom:12px;">💼 Work Experience</div>
          <table style="width:100%;border-collapse:collapse;">
            ${row('Status', application.empstatus)}
            ${row('Last Company', application.company)}
            ${row('Designation', application.designation)}
            ${row('CTC / Salary', formatCtc(application.ctc))}
            ${row('Key Skills', skills.join(', '))}
          </table>
        </div>

        <!-- Preferences -->
        <div style="border:1px solid #E2E8F0;border-radius:12px;padding:18px 20px;margin-bottom:24px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${BRAND.amber};margin-bottom:12px;">🎯 Job Preferences</div>
          <table style="width:100%;border-collapse:collapse;">
            ${row('Job Type', application.jobtype)}
            ${row('Expected Salary', application.expected_ctc)}
            ${row('Notice Period', application.notice)}
            ${row('Preferred Industries', industries.join(', '))}
          </table>
        </div>

        <p style="font-size:13px;color:#64748B;line-height:1.7;margin:0 0 8px;">
          If you have any questions, feel free to reach out to us:
        </p>
        <p style="font-size:13.5px;color:#1E1B4B;line-height:1.8;margin:0;">
          📞 +91 92642 23793 &nbsp;·&nbsp; ✉️ info@staffzeal.in &nbsp;·&nbsp; 💬 <a href="https://wa.me/919264223793" style="color:#1E1B4B;">WhatsApp</a>
        </p>
      </div>

      <!-- Footer -->
      <div style="background:#F8FAFC;padding:18px 32px;text-align:center;border-top:1px solid #E2E8F0;">
        <div style="font-size:11.5px;color:#94A3B8;">© 2025 StaffZeal Placement Services · Patna, Bihar</div>
      </div>

    </div>
  </div>`
}

/**
 * Builds a short internal notification email sent to the ADMIN.
 */
function buildAdminEmail(application, payment) {
  const fullName = `${application.fname} ${application.lname}`.trim()
  return `
  <div style="font-family:'Segoe UI',Helvetica,Arial,sans-serif;padding:24px;">
    <h2 style="color:${BRAND.color};">💰 New Paid Application Received</h2>
    <table style="border-collapse:collapse;width:100%;max-width:520px;">
      ${row('Name', fullName)}
      ${row('Phone', application.phone)}
      ${row('Email', application.email)}
      ${row('City', application.city)}
      ${row('Qualification', application.qualification)}
      ${row('Amount Paid', formatMoney(payment.amount_paise))}
      ${row('Payment ID', payment.razorpay_payment_id)}
      ${row('Application ID', application.id)}
    </table>
    <p style="margin-top:16px;font-size:13px;color:#64748B;">
      Resume: ${application.resume_name ? application.resume_name : 'Not uploaded'}
    </p>
  </div>`
}

function safeArray(val) {
  if (Array.isArray(val)) return val
  if (typeof val === 'string') {
    try { return JSON.parse(val) } catch { return [] }
  }
  return []
}

/**
 * Sends the post-payment confirmation email to the candidate,
 * and a copy/notification to the admin (if ADMIN_EMAIL is configured).
 */
async function sendPaymentConfirmationEmails(application, payment) {
  const t = getTransporter()
  if (!t) {
    console.warn('⚠️  Skipping email send — SMTP not configured.')
    return { sent: false, reason: 'SMTP not configured' }
  }

  const fromAddress = `"${process.env.EMAIL_FROM_NAME || 'StaffZeal'}" <${process.env.EMAIL_FROM_ADDRESS || process.env.SMTP_USER}>`

  const results = { candidate: null, admin: null }

  // 1. Candidate email
  try {
    results.candidate = await t.sendMail({
      from: fromAddress,
      to: application.email,
      subject: '✅ Payment Successful — Your StaffZeal Profile is Active!',
      html: buildCandidateEmail(application, payment),
    })
    console.log(`📧 Confirmation email sent to candidate: ${application.email}`)
  } catch (err) {
    console.error('❌ Failed to send candidate email:', err.message)
  }

  // 2. Admin notification (optional)
  if (process.env.ADMIN_EMAIL) {
    try {
      results.admin = await t.sendMail({
        from: fromAddress,
        to: process.env.ADMIN_EMAIL,
        subject: `💰 New Paid Application — ${application.fname} ${application.lname}`,
        html: buildAdminEmail(application, payment),
      })
      console.log(`📧 Notification email sent to admin: ${process.env.ADMIN_EMAIL}`)
    } catch (err) {
      console.error('❌ Failed to send admin email:', err.message)
    }
  }

  return { sent: true, results }
}

module.exports = { sendPaymentConfirmationEmails }