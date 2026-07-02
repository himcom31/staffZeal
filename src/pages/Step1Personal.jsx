import { useState } from 'react'
import { useForm } from '../hooks/FormContext'
import StepCard from '../components/StepCard'
import { Input, Select, Textarea } from '../components/Fields'
import styles from './Steps.module.css'

export default function Step1Personal() {
  const { data, update, next, STEPS } = useForm()
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!data.fname.trim()) e.fname = 'First name is required'
    if (!data.lname.trim()) e.lname = 'Last name is required'
    if (!data.phone.trim()) e.phone = 'Phone number is required'
    if (!data.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(data.email)) e.email = 'Enter a valid email address'
    if (!data.dob) e.dob = 'Date of birth is required'
    if (!data.gender) e.gender = 'Please select your gender'
    if (!data.city.trim()) e.city = 'Current city is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNext = () => {
    if (validate()) next()
  }

  const set = (field) => (e) => {
    update({ [field]: e.target.value })
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  return (
    <StepCard
      stepNum={1}
      total={STEPS.length}
      title="Personal Information"
      subtitle="Let's start with the basics. Fill in your personal details accurately."
      onNext={handleNext}
    >
      {/* Name row */}
      <div className={styles.row2}>
        <div className={styles.fg}>
          <label className={styles.label}>First Name <span className={styles.req}>*</span></label>
          <Input
            type="text"
            placeholder="e.g. Rahul"
            value={data.fname}
            onChange={set('fname')}
            error={errors.fname}
            icon="👤"
          />
          {errors.fname && <span className={styles.errMsg}>{errors.fname}</span>}
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Last Name <span className={styles.req}>*</span></label>
          <Input
            type="text"
            placeholder="e.g. Kumar"
            value={data.lname}
            onChange={set('lname')}
            error={errors.lname}
          />
          {errors.lname && <span className={styles.errMsg}>{errors.lname}</span>}
        </div>
      </div>

      {/* Contact row */}
      <div className={styles.row2}>
        <div className={styles.fg}>
          <label className={styles.label}>Phone / WhatsApp <span className={styles.req}>*</span></label>
          <Input
            type="tel"
            placeholder="+91 XXXXX XXXXX"
            value={data.phone}
            onChange={set('phone')}
            error={errors.phone}
            icon="📞"
          />
          {errors.phone && <span className={styles.errMsg}>{errors.phone}</span>}
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Email Address <span className={styles.req}>*</span></label>
          <Input
            type="email"
            placeholder="you@example.com"
            value={data.email}
            onChange={set('email')}
            error={errors.email}
            icon="✉️"
          />
          {errors.email && <span className={styles.errMsg}>{errors.email}</span>}
        </div>
      </div>

      {/* DOB / Gender / Marital */}
      <div className={styles.row3}>
        <div className={styles.fg}>
          <label className={styles.label}>Date of Birth <span className={styles.req}>*</span></label>
          <Input
            type="date"
            value={data.dob}
            onChange={set('dob')}
            error={errors.dob}
          />
          {errors.dob && <span className={styles.errMsg}>{errors.dob}</span>}
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Gender <span className={styles.req}>*</span></label>
          <Select value={data.gender} onChange={set('gender')} error={errors.gender}>
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
            <option>Prefer not to say</option>
          </Select>
          {errors.gender && <span className={styles.errMsg}>{errors.gender}</span>}
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Marital Status</label>
          <Select value={data.marital} onChange={set('marital')}>
            <option value="">Select</option>
            <option>Single</option>
            <option>Married</option>
            <option>Divorced</option>
            <option>Widowed</option>
          </Select>
        </div>
      </div>

      {/* City / Pincode */}
      <div className={styles.row2}>
        <div className={styles.fg}>
          <label className={styles.label}>Current City <span className={styles.req}>*</span></label>
          <Input
            type="text"
            placeholder="e.g. Patna"
            value={data.city}
            onChange={set('city')}
            error={errors.city}
            icon="📍"
          />
          {errors.city && <span className={styles.errMsg}>{errors.city}</span>}
        </div>
        <div className={styles.fg}>
          <label className={styles.label}>Pin Code</label>
          <Input
            type="text"
            placeholder="e.g. 800001"
            value={data.pincode}
            onChange={set('pincode')}
            maxLength={6}
          />
        </div>
      </div>

      {/* Address */}
      <div className={styles.fg}>
        <label className={styles.label}>Full Address</label>
        <textarea
          className={styles.textarea}
          rows={3}
          placeholder="House/Flat no., Street, Area, District, State..."
          value={data.address}
          onChange={set('address')}
        />
      </div>
    </StepCard>
  )
}