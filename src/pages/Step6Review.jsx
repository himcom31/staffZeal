import { useState } from 'react'
import { useForm } from '../hooks/FormContext'
import StepCard from '../components/StepCard'
import { SuccessToast } from './Successtoast'
import { submitApplication } from '../api'
import styles from './Steps.module.css'

function ReviewBlock({ title, icon, items }) {
  return (
    <div className={styles.reviewBlock}>
      <div className={styles.reviewBlockTitle}>{icon} {title}</div>
      <div className={styles.reviewGrid}>
        {items.map(([key, val]) => (
          <div key={key} className={styles.reviewItem}>
            <div className={styles.reviewKey}>{key}</div>
            <div className={`${styles.reviewVal} ${!val ? styles.empty : ''}`}>
              {val || '—'}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Step6Review() {
  const { data, next, prev, STEPS, setApplicationId } = useForm()
  const [loading, setLoading] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const formatCtc = (v) => {
    const l = v / 100000
    if (l === 0) return '₹0'
    if (l >= 10) return `₹${(l / 10).toFixed(1)}Cr / yr`
    return `₹${l % 1 === 0 ? l : l.toFixed(1)}L / yr`
  }

  const handleSubmit = async () => {
    if (!agreed) { setError('Please agree to the terms before submitting'); return }
    setError('')
    setLoading(true)
    try {
      const result = await submitApplication({ ...data, agreed })
      setApplicationId(result.applicationId)
      setSubmitted(true)
      // Let the user see the success confirmation briefly before moving to payment
      setTimeout(() => next(), 1400)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <StepCard
      stepNum={6}
      total={STEPS.length}
      title="Review & Submit"
      subtitle="Almost there! Please review your information before submitting."
      onNext={handleSubmit}
      onPrev={prev}
      nextLabel={submitted ? 'Submitted ✓' : 'Submit Application'}
      loading={loading}
    >
      <div className={styles.reviewSection}>
        <ReviewBlock
          title="Personal Information"
          icon="👤"
          items={[
            ['Full Name', `${data.fname} ${data.lname}`.trim()],
            ['Phone / WhatsApp', data.phone],
            ['Email', data.email],
            ['Date of Birth', data.dob],
            ['Gender', data.gender],
            ['Marital Status', data.marital],
            ['Current City', data.city],
            ['Pin Code', data.pincode],
          ]}
        />

        <ReviewBlock
          title="Education"
          icon="🎓"
          items={[
            ['Qualification', data.qualification],
            ['Stream', data.stream],
            ['College / University', data.college],
            ['Passing Year', data.passyear],
            ['Percentage / CGPA', data.percentage],
          ]}
        />

        <ReviewBlock
          title="Work Experience"
          icon="💼"
          items={[
            ['Status', data.empstatus],
            ['Experience', data.exp_years],
            ['Last Company', data.company],
            ['Designation', data.designation],
            ['CTC / Salary', formatCtc(data.ctc)],
          ]}
        />

        {/* Skills */}
        {data.skills?.length > 0 && (
          <div className={styles.reviewBlock}>
            <div className={styles.reviewBlockTitle}>🛠️ Key Skills</div>
            <div className={styles.tagRow}>
              {data.skills.map(s => <span key={s} className={styles.reviewTag}>{s}</span>)}
            </div>
          </div>
        )}

        <ReviewBlock
          title="Job Preferences"
          icon="🎯"
          items={[
            ['Job Type', data.jobtype],
            ['Work Mode', data.workmode],
            ['Expected CTC', data.expected_ctc],
            ['Notice Period', data.notice],
            ['Willing to Relocate', data.relocate],
            ['Preferred Location', data.pref_location],
          ]}
        />

        {/* Industries */}
        {data.industries?.length > 0 && (
          <div className={styles.reviewBlock}>
            <div className={styles.reviewBlockTitle}>🏢 Preferred Industries</div>
            <div className={styles.tagRow}>
              {data.industries.map(i => <span key={i} className={styles.reviewTagAmber}>{i}</span>)}
            </div>
          </div>
        )}

        <ReviewBlock
          title="Documents"
          icon="📄"
          items={[
            ['Resume', data.resume ? `${data.resume.name} (${(data.resume.size / 1024).toFixed(0)} KB)` : 'Not uploaded'],
            ['Heard about us', data.source],
          ]}
        />
      </div>

      {/* Terms */}
      {submitted && (
        <SuccessToast
          message="Application submitted successfully!"
          sub="Redirecting you to the document verification & payment step…"
        />
      )}

      <label
        className={`${styles.termsLabel} ${agreed ? styles.termsLabelActive : ''}`}
        onClick={() => setAgreed(a => !a)}
      >
        <div className={`${styles.termsBox} ${agreed ? styles.termsBoxActive : ''}`}>
          {agreed && (
            <svg viewBox="0 0 24 24">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>
        <div className={styles.termsText}>
          I confirm all information provided is accurate and complete. I agree to StaffZeal's{' '}
          <a href="#" onClick={e => e.stopPropagation()}>Privacy Policy</a> and{' '}
          <a href="#" onClick={e => e.stopPropagation()}>Terms of Service</a>. I consent to being contacted by StaffZeal consultants regarding job opportunities.
        </div>
      </label>

      {error && (
        <div style={{
          background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626',
          borderRadius: '10px', padding: '12px 16px', fontSize: '13.5px', fontWeight: 500,
        }}>
          ⚠️ {error}
        </div>
      )}

      <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--slate2)' }}>
        🔒 Your information is encrypted and will only be shared with relevant companies
      </div>
    </StepCard>
  )
}