import { useForm } from '../hooks/FormContext'
import styles from './ProgressRail.module.css'

export default function ProgressRail() {
  const { step, STEPS, goTo } = useForm()
  const pct = Math.round(((step - 1) / (STEPS.length - 1)) * 100)

  return (
    <aside className={styles.rail}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoMark}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
          </svg>
        </div>
        <div>
          <div className={styles.logoName}>Staff<span>Zeal</span></div>
          <div className={styles.logoTagline}>Career Application</div>
        </div>
      </div>

      {/* Progress */}
      <div className={styles.progressWrap}>
        <div className={styles.progressLabel}>
          <span>Progress</span>
          <span className={styles.progressPct}>{pct}%</span>
        </div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Steps */}
      <nav className={styles.steps}>
        {STEPS.map((s, i) => {
          const state = step === s.id ? 'active' : step > s.id ? 'done' : 'pending'
          return (
            <button
              key={s.id}
              className={`${styles.stepBtn} ${styles[state]}`}
              onClick={() => step > s.id && goTo(s.id)}
              disabled={step <= s.id}
              type="button"
            >
              {/* Connector line */}
              {i < STEPS.length - 1 && (
                <div className={`${styles.connector} ${step > s.id ? styles.connectorDone : ''}`} />
              )}
              <div className={styles.stepDot}>
                {state === 'done' ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <span>{s.id}</span>
                )}
              </div>
              <div className={styles.stepInfo}>
                <div className={styles.stepLabel}>{s.label}</div>
                <div className={styles.stepState}>
                  {state === 'done' ? 'Completed' : state === 'active' ? 'In Progress' : 'Upcoming'}
                </div>
              </div>
            </button>
          )
        })}
      </nav>

      {/* Bottom tip */}
      <div className={styles.tip}>
        <div className={styles.tipIcon}>💡</div>
        <div className={styles.tipText}>
          All fields marked <span>*</span> are required. Your data is secure and encrypted.
        </div>
      </div>
    </aside>
  )
}