import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import { AdminAuthProvider, RequireAdmin } from './admin-components/AdminAuth.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Admin routes — checked first */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />

          {/*
            Everything else — including "/" and your existing
            "/user/formSubmit/payment" route inside App.jsx — goes to App.
            The "/*" wildcard lets App's own internal <Routes> keep working
            exactly as before. App.jsx needs no changes.
          */}
          <Route path="/*" element={<App />} />
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  </StrictMode>,
)