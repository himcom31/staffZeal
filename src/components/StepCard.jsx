import { useEffect, useRef, useState } from 'react'
import styles from './StepCard.module.css'

export default function StepCard({ title, subtitle, stepNum, total, onNext, onPrev, children, nextLabel = 'Continue', loading = false }) {
  const [anim, setAnim] = useState('enter')
  const prevRef = useRef(null)

  useEffect(() => {
    setAnim('enter')
    const t = setTimeout(() => setAnim(''), 500)
    return () => clearTimeout(t)
  }, [stepNum])

  return (
    <div className={`${styles.card} ${anim === 'enter' ? styles.enter : ''}`}>
      {/* Step header */}
      <div className={styles.header}>
        <div className={styles.meta}>
          <span className={styles.eyebrow}>Step {stepNum} of {total}</span>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {/* Mobile step pills */}
        <div className={styles.pills}>
          {Array.from({ length: total }, (_, i) => (
            <div
              key={i}
              className={`${styles.pill} ${i + 1 === stepNum ? styles.pillActive : ''} ${i + 1 < stepNum ? styles.pillDone : ''}`}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className={styles.body}>
        {children}
      </div>

      {/* Footer nav */}
      <div className={styles.footer}>
        {stepNum > 1 && (
          <button type="button" className={styles.backBtn} onClick={onPrev}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button
          type="button"
          className={styles.nextBtn}
          onClick={onNext}
          disabled={loading}
        >
          {loading ? (
            <span className={styles.spinner} />
          ) : (
            <>
              {nextLabel}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </>
          )}
        </button>
      </div>
    </div>
  )
}