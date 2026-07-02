import { createContext, useContext, useState } from 'react'

const FormContext = createContext(null)

export const STEPS = [
  { id: 1, label: 'Personal Info',   icon: '👤' },
  { id: 2, label: 'Education',       icon: '🎓' },
  { id: 3, label: 'Experience',      icon: '💼' },
  { id: 4, label: 'Preferences',     icon: '🎯' },
  { id: 5, label: 'Documents',       icon: '📄' },
  { id: 6, label: 'Review',          icon: '✅' },
  { id: 7, label: 'Payment',         icon: '💳' },
]

const initialData = {
  fname: '', lname: '', phone: '', email: '',
  dob: '', gender: '', marital: '', city: '', pincode: '', address: '',
  qualification: '', stream: '', college: '', passyear: '', percentage: '',
  empstatus: 'Fresher', exp_years: '', company: '', designation: '', ctc: 300000, skills: [],
  jobtype: '', workmode: '', industries: [], pref_location: '', expected_ctc: '', notice: '', relocate: '',
  resume: null, source: '', extra: '',
  agreed: false,
}

export function FormProvider({ children }) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState(initialData)
  const [direction, setDirection] = useState('forward')
  const [applicationId, setApplicationId] = useState(null)

  const update = (fields) => setData(prev => ({ ...prev, ...fields }))

  const next = () => {
    setDirection('forward')
    setStep(s => Math.min(s + 1, STEPS.length))
  }

  const prev = () => {
    setDirection('backward')
    setStep(s => Math.max(s - 1, 1))
  }

  const goTo = (n) => {
    setDirection(n > step ? 'forward' : 'backward')
    setStep(n)
  }

  return (
    <FormContext.Provider value={{ step, data, update, next, prev, goTo, direction, STEPS, applicationId, setApplicationId }}>
      {children}
    </FormContext.Provider>
  )
}

export const useForm = () => useContext(FormContext)