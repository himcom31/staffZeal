import { useState } from 'react'
import { useForm } from '../hooks/FormContext'
import StepCard from '../components/StepCard'
import { Select } from '../components/Fields'
import styles from './Steps.module.css'

export default function Step5Documents() {
  const { data, update, next, prev, STEPS } = useForm()
  const [drag, setDrag] = useState(false)

  const handleFile = (file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { alert('File size must be under 5 MB'); return }
    update({ resume: file })
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    return `${(bytes / 1024).toFixed(0)} KB`
  }

  return (
    <StepCard
      stepNum={5}
      total={STEPS.length}
      title="Resume & Documents"
      subtitle="Upload your latest resume. A good resume improves your placement speed significantly."
      onNext={next}
      onPrev={prev}
      nextLabel="Continue to Review"
    >
      {/* Upload zone */}
      {!data.resume ? (
        <div
          className={`${styles.uploadZone} ${drag ? styles.uploadZoneDrag : ''}`}
          onDragOver={e => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={e => handleFile(e.target.files[0])}
          />
          <div className={styles.uzIcon}>📄</div>
          <div className={styles.uzTitle}>Drag & drop your resume here</div>
          <div className={styles.uzSub}>or click to browse from your device</div>
          <div className={styles.uzBadges}>
            <span className={styles.uzBadge}>PDF</span>
            <span className={styles.uzBadge}>DOC</span>
            <span className={styles.uzBadge}>DOCX</span>
            <span className={styles.uzBadge}>Max 5 MB</span>
          </div>
        </div>
      ) : (
        <div className={styles.uploadPreview}>
          <div className={styles.upFileIcon}>📄</div>
          <div className={styles.upName}>{data.resume.name}</div>
          <div className={styles.upSize}>{formatSize(data.resume.size)}</div>
          <button className={styles.upRemove} onClick={() => update({ resume: null })} type="button">✕</button>
        </div>
      )}

      <div className={styles.infoBanner}>
        <span>💡</span>
        <span>Upload a clear, updated resume in PDF format. Make sure it includes your contact details, education, and work experience.</span>
      </div>

      <div className={styles.divider} />

      {/* Source */}
      <div className={styles.fg}>
        <label className={styles.label}>How did you hear about StaffZeal?</label>
        <Select value={data.source} onChange={e => update({ source: e.target.value })}>
          <option value="">Select</option>
          <option>Google Search</option>
          <option>Facebook / Instagram</option>
          <option>LinkedIn</option>
          <option>WhatsApp</option>
          <option>Friend / Referral</option>
          <option>Walk-in at Office</option>
          <option>Job Portal</option>
          <option>Other</option>
        </Select>
      </div>

      {/* Extra notes */}
      <div className={styles.fg}>
        <label className={styles.label}>Anything else you'd like to tell us?</label>
        <textarea
          className={styles.textarea}
          rows={3}
          placeholder="Any special skills, certifications, or information you want us to know…"
          value={data.extra}
          onChange={e => update({ extra: e.target.value })}
        />
      </div>
    </StepCard>
  )
}