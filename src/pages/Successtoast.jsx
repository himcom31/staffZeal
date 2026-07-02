import styles from './SuccessToast.module.css'

/**
 * Small inline success banner — shown briefly after an action succeeds
 * (e.g. "Application submitted").
 */
export function SuccessToast({ message, sub }) {
  return (
    <div className={styles.toast}>
      <div className={styles.toastIcon}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <div>
        <div className={styles.toastMsg}>{message}</div>
        {sub && <div className={styles.toastSub}>{sub}</div>}
      </div>
    </div>
  )
}

/**
 * Full-screen success modal — shown after the entire flow (application + payment)
 * is complete. Blocks the page until the user dismisses or it auto-redirects.
 */
export function SuccessModal({ title, message, email, onClose, closeLabel = 'Done' }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.modalIconWrap}>
          <div className={styles.modalIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>
        <h2 className={styles.modalTitle}>{title}</h2>
        <p className={styles.modalMsg}>{message}</p>
        {email && (
          <div className={styles.emailBox}>
            ✉️ A confirmation has been sent to <strong>{email}</strong>
          </div>
        )}
        <button className={styles.modalBtn} onClick={onClose} type="button">
          {closeLabel}
        </button>
      </div>
    </div>
  )
}