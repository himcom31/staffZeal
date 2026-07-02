import { useState } from 'react'
import { useForm } from '../hooks/FormContext'
import StepCard from '../components/StepCard'
import { Input, Select } from '../components/Fields'
import styles from './Steps.module.css'

const years = Array.from({ length: 35 }, (_, i) => 2024 - i)

export default function Step2Education() {
  const { data, update, next, prev, STEPS } = useForm()
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!data.qualification) e.qualification = 'Please select your highest qualification'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNext = () => { if (validate()) next() }
  const set = (field) => (e) => {
    update({ [field]: e.target.value })
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  return (
    <StepCard
      stepNum={2}
      total={STEPS.length}
      title="Education Qualification"
      subtitle="Tell us about your academic background. This helps us find the right match."
      onNext={handleNext}
      onPrev={prev}
    >
      {/* Qualification banner */}
      <div className={styles.infoBanner}>
        <span>🎓</span>
        <span>Your educational background helps us place you with the right companies. Select all that apply to you.</span>
      </div>

      <div className={styles.row2}>
        <div className={styles.fg}>
          <label className={styles.label}>Highest Qualification <span className={styles.req}>*</span></label>
          <Select value={data.qualification} onChange={set('qualification')} error={errors.qualification}>
            <option value="">Select qualification</option>
            <option>10th Pass</option>
            <option>12th Pass</option>
            <option>ITI / Diploma</option>
            <option>B.A. (Bachelor of Arts)</option>
            <option>B.Sc. (Bachelor of Science)</option>
            <option>B.Com (Bachelor of Commerce)</option>
            <option>BBA (Bachelor of Business Administration)</option>
            <option>B.Tech / B.E. (Engineering)</option>
            <option>BCA (Bachelor of Computer Applications)</option>
            <option>M.A. / M.Sc. / M.Com</option>
            <option>MBA (Master of Business Administration)</option>
            <option>M.Tech / M.E.</option>
            <option>MCA</option>
            <option>Ph.D / Doctorate</option>
            <option>Other</option>
          </Select>
          {errors.qualification && <span className={styles.errMsg}>{errors.qualification}</span>}
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Specialisation / Stream</label>
          <Input
            type="text"
            placeholder="e.g. Commerce, Computer Science"
            value={data.stream}
            onChange={set('stream')}
          />
        </div>
      </div>

      <div className={styles.row3}>
        <div className={styles.fg}>
          <label className={styles.label}>College / University</label>
          <Input
            type="text"
            placeholder="e.g. Patna University"
            value={data.college}
            onChange={set('college')}
          />
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Passing Year</label>
          <Select value={data.passyear} onChange={set('passyear')}>
            <option value="">Year</option>
            {years.map(y => <option key={y}>{y}</option>)}
          </Select>
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Percentage / CGPA</label>
          <Input
            type="text"
            placeholder="e.g. 72% or 7.8 CGPA"
            value={data.percentage}
            onChange={set('percentage')}
          />
        </div>
      </div>
    </StepCard>
  )
}