import { useState } from 'react'
import { useForm } from '../hooks/FormContext'
import StepCard from '../components/StepCard'
import { Input, Select, RadioGroup, TagInput, RangeSlider } from '../components/Fields'
import styles from './Steps.module.css'

const empOptions = [
  { value: 'Fresher', label: 'Fresher', sub: 'No prior experience' },
  { value: 'Employed', label: 'Currently Employed', sub: 'Working right now' },
  { value: 'Unemployed', label: 'Experienced', sub: 'Previously worked' },
]

export default function Step3Experience() {
  const { data, update, next, prev, STEPS } = useForm()
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!data.skills || data.skills.length === 0) e.skills = 'Please add at least one skill'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNext = () => { if (validate()) next() }
  const set = (field) => (e) => update({ [field]: e.target.value })

  return (
    <StepCard
      stepNum={3}
      total={STEPS.length}
      title="Work Experience"
      subtitle="Share your professional background and key skills."
      onNext={handleNext}
      onPrev={prev}
    >
      {/* Employment status */}
      <div className={styles.fg}>
        <label className={styles.label}>Employment Status <span className={styles.req}>*</span></label>
        <RadioGroup
          name="empstatus"
          options={empOptions}
          value={data.empstatus}
          onChange={v => update({ empstatus: v })}
        />
      </div>

      {/* Experience details - shown when not fresher */}
      {data.empstatus !== 'Fresher' && (
        <div className={styles.row3}>
          <div className={styles.fg}>
            <label className={styles.label}>Total Experience</label>
            <Select value={data.exp_years} onChange={set('exp_years')}>
              <option value="">Select</option>
              <option>Less than 1 year</option>
              {['1','2','3','4','5','6','7','8','9','10+'].map(y => (
                <option key={y}>{y} {y === '10+' ? 'Years' : y === '1' ? 'Year' : 'Years'}</option>
              ))}
            </Select>
          </div>
          <div className={styles.fg}>
            <label className={styles.label}>Current / Last Company</label>
            <Input
              type="text"
              placeholder="Company name"
              value={data.company}
              onChange={set('company')}
            />
          </div>
          <div className={styles.fg}>
            <label className={styles.label}>Current / Last Designation</label>
            <Input
              type="text"
              placeholder="e.g. Sales Executive"
              value={data.designation}
              onChange={set('designation')}
            />
          </div>
        </div>
      )}

      {/* CTC slider */}
      <div className={styles.fg}>
        <label className={styles.label}>
          {data.empstatus === 'Fresher' ? 'Expected Starting Salary' : 'Current / Last Drawn CTC'}
        </label>
        <RangeSlider
          value={data.ctc}
          onChange={v => update({ ctc: v })}
        />
        <span className={styles.hint}>Drag the slider to set your salary</span>
      </div>

      <div className={styles.divider} />

      {/* Skills */}
      <div className={styles.fg}>
        <label className={styles.label}>Key Skills <span className={styles.req}>*</span></label>
        <TagInput
          value={data.skills}
          onChange={v => { update({ skills: v }); setErrors(p => ({ ...p, skills: '' })) }}
          placeholder="Type a skill and press Enter… e.g. Sales, MS Excel, Tally"
        />
        {errors.skills
          ? <span className={styles.errMsg}>{errors.skills}</span>
          : <span className={styles.hint}>Press Enter or comma after each skill</span>
        }
      </div>
    </StepCard>
  )
}