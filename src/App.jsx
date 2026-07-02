import { Routes, Route } from "react-router-dom";

import { FormProvider, useForm } from './hooks/FormContext'
import ProgressRail from './components/ProgressRail'
import Step1Personal from './pages/Step1Personal'
import Step2Education from './pages/Step2Education'
import Step3Experience from './pages/Step3Experience'
import Step4Preferences from './pages/Step4Preferences'
import Step5Documents from './pages/Step5Documents'
import Step6Review from './pages/Step6Review'
import Step7Payment from './pages/Step7payment'
import styles from './App.module.css'


function FormApp() {
  const { step } = useForm()

  const stepMap = {
    1: <Step1Personal />,
    2: <Step2Education />,
    3: <Step3Experience />,
    4: <Step4Preferences />,
    5: <Step5Documents />,
    6: <Step6Review />,
    7: <Step7Payment/>
  }

  return (
    <div className={styles.layout}>
      <ProgressRail />
      <main className={styles.main}>
        {/* Mobile top bar */}
        <div className={styles.mobileNav}>
          <div className={styles.mobileLogo}>
            Staff<span>Zeal</span>
          </div>
          <a href="index.html" className={styles.mobileBack}>← Home</a>
        </div>

        <div className={styles.formWrap}>
          {stepMap[step]}
        </div>

        {/* Footer */}
        <footer className={styles.footer}>
          <div>© 2025 StaffZeal Placement Services · Patna, Bihar</div>
          <div className={styles.footerRight}>
            <a href="tel:+919264223793">📞 +91 92642 23793</a>
            <a href="https://wa.me/919264223793">💬 WhatsApp</a>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default function App() {
  return (
<>
<Routes>
        <Route path="/user/formSubmit/payment" element={<Step7Payment />} />


</Routes>

    <FormProvider>
      <FormApp />
    </FormProvider>
    </>
  )
}