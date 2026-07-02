import { useState } from 'react'
import { useForm } from '../hooks/FormContext'
import StepCard from '../components/StepCard'
import { Input, Select, RadioGroup, CheckGrid } from '../components/Fields'
import styles from './Steps.module.css'

const industries = [
  { value: 'Manufacturing', label: '🏭 Manufacturing' },
  { value: 'Retail / FMCG', label: '🛒 Retail / FMCG' },
  { value: 'Healthcare', label: '🏥 Healthcare' },
  { value: 'Banking & Finance', label: '🏦 Banking & Finance' },
  { value: 'IT & BPO', label: '💻 IT & BPO' },
  { value: 'Logistics', label: '🚚 Logistics' },
  { value: 'Construction', label: '🏗️ Construction' },
  { value: 'Education', label: '📚 Education' },
  { value: 'Hospitality', label: '🍽️ Hospitality' },
]

const relocateOpts = [
  { value: 'Yes', label: 'Yes, open to relocation' },
  { value: 'No', label: 'No, prefer current city' },
  { value: 'Depends', label: 'Depends on opportunity' },
]

export default function Step4Preferences() {
  const { data, update, next, prev, STEPS } = useForm()
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!data.jobtype) e.jobtype = 'Please select preferred job type'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNext = () => { if (validate()) next() }
  const set = (field) => (e) => {
    update({ [field]: e.target.value })
    if (errors[field]) setErrors(p => ({ ...p, [field]: '' }))
  }

  return (
    <StepCard
      stepNum={4}
      total={STEPS.length}
      title="Job Preferences"
      subtitle="Tell us what you're looking for. More details = faster placement."
      onNext={handleNext}
      onPrev={prev}
    >
      <div className={styles.row2}>
        <div className={styles.fg}>
          <label className={styles.label}>Preferred Job Type <span className={styles.req}>*</span></label>
          <Select value={data.jobtype} onChange={set('jobtype')} error={errors.jobtype}>
            <option value="">Select type</option>
            <option>Full Time</option>
            <option>Part Time</option>
            <option>Contract / Temporary</option>
            <option>Internship</option>
            <option>Any</option>
          </Select>
          {errors.jobtype && <span className={styles.errMsg}>{errors.jobtype}</span>}
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Preferred Work Mode</label>
          <Select value={data.workmode} onChange={set('workmode')}>
            <option value="">Select</option>
            <option>On-site / Office</option>
            <option>Work From Home</option>
            <option>Hybrid</option>
            <option>Any</option>
          </Select>
        </div>
      </div>

      {/* Industries */}
      <div className={styles.fg}>
        <label className={styles.label}>Preferred Industries / Sectors</label>
        <CheckGrid
          options={industries}
          value={data.industries}
          onChange={v => update({ industries: v })}
        />
        <span className={styles.hint}>Select all that interest you — more options = better matches</span>
      </div>

      <div className={styles.row2}>
        <div className={styles.fg}>
          <label className={styles.label}>Preferred Location</label>
          <Input
            type="text"
            placeholder="e.g. Patna, Bihar or Pan India"
            value={data.pref_location}
            onChange={set('pref_location')}
            icon="📍"
          />
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Expected Salary (per year)</label>
          <Select value={data.expected_ctc} onChange={set('expected_ctc')}>
            <option value="">Select range</option>
            <option>Below ₹1,00,000</option>
            <option>₹1,00,000 – ₹2,00,000</option>
            <option>₹2,00,000 – ₹3,00,000</option>
            <option>₹3,00,000 – ₹5,00,000</option>
            <option>₹5,00,000 – ₹8,00,000</option>
            <option>₹8,00,000 – ₹12,00,000</option>
            <option>Above ₹12,00,000</option>
            <option>Open to Discussion</option>
          </Select>
        </div>
      </div>

      <div className={styles.fg}>
        <label className={styles.label}>Notice Period / Joining Availability</label>
        <Select value={data.notice} onChange={set('notice')}>
          <option value="">Select</option>
          <option>Immediately Available</option>
          <option>Within 1 Week</option>
          <option>Within 15 Days</option>
          <option>1 Month</option>
          <option>2 Months</option>
          <option>3 Months</option>
          <option>More than 3 Months</option>
        </Select>
      </div>

      <div className={styles.fg}>
        <label className={styles.label}>Willing to Relocate?</label>
        <RadioGroup
          name="relocate"
          options={relocateOpts}
          value={data.relocate}
          onChange={v => update({ relocate: v })}
        />
      </div>
    </StepCard>
  )
}