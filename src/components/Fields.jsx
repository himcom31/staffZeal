import { useState } from 'react'
import styles from './Fields.module.css'

/* ── Text / Tel / Email / Date / Number Input ── */
export function Field({ label, required, hint, error, icon, children, ...rest }) {
  return (
    <div className={`${styles.fg} ${error ? styles.hasErr : ''}`}>
      {label && (
        <label className={styles.label}>
          {label}
          {required && <span className={styles.req}>*</span>}
        </label>
      )}
      <div className={icon ? styles.iconWrap : ''}>
        {icon && <span className={styles.icon}>{icon}</span>}
        {children}
      </div>
      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && <span className={styles.errMsg}>{error}</span>}
    </div>
  )
}

export function Input({ icon, error, className = '', ...props }) {
  return (
    <div className={icon ? styles.iconWrap : ''} style={{ width: '100%' }}>
      {icon && <span className={styles.icon}>{icon}</span>}
      <input
        className={`${styles.input} ${icon ? styles.inputWithIcon : ''} ${error ? styles.inputErr : ''} ${className}`}
        {...props}
      />
    </div>
  )
}

export function Select({ error, children, ...props }) {
  return (
    <select
      className={`${styles.select} ${error ? styles.inputErr : ''}`}
      {...props}
    >
      {children}
    </select>
  )
}

export function Textarea({ error, ...props }) {
  return (
    <textarea
      className={`${styles.textarea} ${error ? styles.inputErr : ''}`}
      {...props}
    />
  )
}

/* ── Radio Card Group ── */
export function RadioGroup({ name, options, value, onChange }) {
  return (
    <div className={styles.radioGroup}>
      {options.map(opt => (
        <label
          key={opt.value}
          className={`${styles.radioCard} ${value === opt.value ? styles.radioActive : ''}`}
        >
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
          />
          <span className={styles.radioMark} />
          <span className={styles.radioLabel}>{opt.label}</span>
          {opt.sub && <span className={styles.radioSub}>{opt.sub}</span>}
        </label>
      ))}
    </div>
  )
}

/* ── Checkbox Card Grid ── */
export function CheckGrid({ options, value = [], onChange }) {
  const toggle = (v) => {
    onChange(value.includes(v) ? value.filter(x => x !== v) : [...value, v])
  }
  return (
    <div className={styles.checkGrid}>
      {options.map(opt => (
        <label
          key={opt.value}
          className={`${styles.checkCard} ${value.includes(opt.value) ? styles.checkActive : ''}`}
        >
          <input
            type="checkbox"
            checked={value.includes(opt.value)}
            onChange={() => toggle(opt.value)}
          />
          <span className={styles.checkBox}>
            {value.includes(opt.value) && (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </span>
          <span className={styles.checkLabel}>{opt.label}</span>
        </label>
      ))}
    </div>
  )
}

/* ── Skills Tag Input ── */
export function TagInput({ value = [], onChange, placeholder }) {
  const [inputVal, setInputVal] = useState('')

  const add = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const v = inputVal.replace(',', '').trim()
      if (v && !value.includes(v)) onChange([...value, v])
      setInputVal('')
    }
  }
  const remove = (v) => onChange(value.filter(x => x !== v))

  return (
    <div
      className={styles.tagWrap}
      onClick={() => document.getElementById('tag-input')?.focus()}
    >
      {value.map(v => (
        <span key={v} className={styles.tag}>
          {v}
          <button type="button" onClick={() => remove(v)}>×</button>
        </span>
      ))}
      <input
        id="tag-input"
        className={styles.tagInput}
        value={inputVal}
        onChange={e => setInputVal(e.target.value)}
        onKeyDown={add}
        placeholder={value.length === 0 ? placeholder : ''}
      />
    </div>
  )
}

/* ── Salary Range Slider ── */
export function RangeSlider({ value, onChange, min = 0, max = 1500000, step = 25000 }) {
  const pct = ((value - min) / (max - min)) * 100
  const display = () => {
    const l = value / 100000
    if (l >= 10) return `₹${(l / 10).toFixed(1)}Cr / yr`
    if (l === 0) return '₹0 / yr'
    return `₹${l % 1 === 0 ? l : l.toFixed(1)}L / yr`
  }
  return (
    <div className={styles.rangeWrap}>
      <span className={styles.rangeMin}>₹0</span>
      <div className={styles.rangeTrack}>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className={styles.rangeInput}
          style={{ '--pct': `${pct}%` }}
        />
        <div className={styles.rangeFill} style={{ width: `${pct}%` }} />
      </div>
      <span className={styles.rangeVal}>{display()}</span>
    </div>
  )
}