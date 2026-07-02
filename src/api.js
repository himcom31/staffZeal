// Central place for all backend API calls.
// Set VITE_API_URL in a .env file at the project root, e.g.:
//   VITE_API_URL=http://localhost:5000/api
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

/**
 * Submits the full application (including resume file) as multipart/form-data.
 * `data` is the FormContext state object; `resumeFile` is a File object or null.
 */
export async function submitApplication(data) {
  const fd = new FormData()

  // Append all simple fields
  const fields = [
    'fname', 'lname', 'phone', 'email', 'dob', 'gender', 'marital', 'city', 'pincode', 'address',
    'qualification', 'stream', 'college', 'passyear', 'percentage',
    'empstatus', 'exp_years', 'company', 'designation', 'ctc',
    'jobtype', 'workmode', 'pref_location', 'expected_ctc', 'notice', 'relocate',
    'source', 'extra',
  ]
  fields.forEach(f => fd.append(f, data[f] ?? ''))

  // Arrays as JSON strings
  fd.append('skills', JSON.stringify(data.skills || []))
  fd.append('industries', JSON.stringify(data.industries || []))
  fd.append('agreed_terms', data.agreed ? 'true' : 'false')

  // Resume file
  if (data.resume) {
    fd.append('resume', data.resume)
  }

  const res = await fetch(`${API_URL}/applications`, {
    method: 'POST',
    body: fd,
  })

  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to submit application')
  }
  return json // { success, applicationId, message }
}

/**
 * Creates a Razorpay order for the given application.
 */
export async function createPaymentOrder(applicationId) {
  const res = await fetch(`${API_URL}/payments/create-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ applicationId }),
  })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to create payment order')
  }
  return json // { success, order, key, prefill }
}

/**
 * Verifies a completed Razorpay payment server-side.
 */
export async function verifyPayment(payload) {
  const res = await fetch(`${API_URL}/payments/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Payment verification failed')
  }
  return json
}

/**
 * Polls current payment status for an application.
 */
export async function getPaymentStatus(applicationId) {
  const res = await fetch(`${API_URL}/payments/status/${applicationId}`)
  return res.json()
}

// ════════════════════════════════════════════
// 🆕 NEW — Public settings (used by Step7Payment to show current price)
// ════════════════════════════════════════════

export async function getPublicFee() {
  const res = await fetch(`${API_URL}/settings/fee`)
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Could not fetch application fee')
  }
  return json // { success, fee: { paise, rupees } }
}

// ════════════════════════════════════════════
// 🆕 NEW — Admin API calls
// ════════════════════════════════════════════

function authHeader() {
  const token = localStorage.getItem('admin_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function adminLogin(username, password) {
  const res = await fetch(`${API_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Login failed')
  }
  return json // { success, token, expiresIn }
}

export async function adminGetStats() {
  const res = await fetch(`${API_URL}/admin/stats`, { headers: authHeader() })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to load stats')
  }
  return json
}

export async function adminListApplications(params = {}) {
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${API_URL}/admin/applications?${query}`, { headers: authHeader() })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to load applications')
  }
  return json
}

export async function adminGetApplication(id) {
  const res = await fetch(`${API_URL}/admin/applications/${id}`, { headers: authHeader() })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to load application')
  }
  return json
}

export async function adminGetFee() {
  const res = await fetch(`${API_URL}/admin/settings/fee`, { headers: authHeader() })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to load fee')
  }
  return json
}

export async function adminUpdateFee(rupees) {
  const res = await fetch(`${API_URL}/admin/settings/fee`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ rupees }),
  })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to update fee')
  }
  return json
}