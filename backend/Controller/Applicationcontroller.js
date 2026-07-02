const { v4: uuidv4 } = require('uuid')
const { pool } = require('../config/db')

/**
 * POST /api/applications
 * Creates a new job application (Step 1–6 data submitted together)
 */
async function createApplication(req, res) {
  try {
    const id = uuidv4()
    const b = req.body
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress

    // Basic required-field validation (defense in depth — express-validator also runs)
    const required = ['fname', 'lname', 'phone', 'email', 'city']
    for (const field of required) {
      if (!b[field] || !String(b[field]).trim()) {
        return res.status(400).json({ success: false, message: `Missing required field: ${field}` })
      }
    }

    // Resume file info (if uploaded via multer)
    const resumePath = req.file ? req.file.path.replace(/\\/g, '/') : null
    const resumeName = req.file ? req.file.originalname : null

    const sql = `
      INSERT INTO applications (
        id, status,
        fname, lname, phone, email, dob, gender, marital, city, pincode, address,
        qualification, stream, college, passyear, percentage,
        empstatus, exp_years, company, designation, ctc, skills,
        jobtype, workmode, industries, pref_location, expected_ctc, notice, relocate,
        resume_path, resume_name, source, extra,
        agreed_terms, ip_address
      ) VALUES (?, 'submitted', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    const values = [
      id,
      b.fname, b.lname, b.phone, b.email, b.dob || null, b.gender || null, b.marital || null,
      b.city, b.pincode || null, b.address || null,
      b.qualification || null, b.stream || null, b.college || null, b.passyear || null, b.percentage || null,
      b.empstatus || null, b.exp_years || null, b.company || null, b.designation || null,
      b.ctc ? Number(b.ctc) : null,
      JSON.stringify(safeParseArray(b.skills)),
      b.jobtype || null, b.workmode || null,
      JSON.stringify(safeParseArray(b.industries)),
      b.pref_location || null, b.expected_ctc || null, b.notice || null, b.relocate || null,
      resumePath, resumeName, b.source || null, b.extra || null,
      b.agreed_terms === 'true' || b.agreed_terms === true ? 1 : 0,
      ip,
    ]

    await pool.query(sql, values)

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      applicationId: id,
    })
  } catch (err) {
    console.error('createApplication error:', err)
    return res.status(500).json({ success: false, message: 'Failed to submit application', error: err.message })
  }
}

/**
 * GET /api/applications/:id
 */
async function getApplication(req, res) {
  try {
    const { id } = req.params
    const [rows] = await pool.query('SELECT * FROM applications WHERE id = ?', [id])

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found' })
    }

    return res.json({ success: true, data: rows[0] })
  } catch (err) {
    console.error('getApplication error:', err)
    return res.status(500).json({ success: false, message: 'Failed to fetch application' })
  }
}

/**
 * GET /api/applications  (admin — list all, paginated)
 */
async function listApplications(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(100, parseInt(req.query.limit) || 20)
    const offset = (page - 1) * limit
    const status = req.query.status

    let where = ''
    const params = []
    if (status) {
      where = 'WHERE status = ?'
      params.push(status)
    }

    const [rows] = await pool.query(
      `SELECT id, fname, lname, phone, email, city, status, created_at
       FROM applications ${where}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    )

    const [countRows] = await pool.query(
      `SELECT COUNT(*) as total FROM applications ${where}`,
      params
    )

    return res.json({
      success: true,
      data: rows,
      pagination: {
        page, limit,
        total: countRows[0].total,
        totalPages: Math.ceil(countRows[0].total / limit),
      },
    })
  } catch (err) {
    console.error('listApplications error:', err)
    return res.status(500).json({ success: false, message: 'Failed to list applications' })
  }
}

/**
 * PATCH /api/applications/:id/status  (admin — update status)
 */
async function updateStatus(req, res) {
  try {
    const { id } = req.params
    const { status } = req.body

    const valid = ['draft', 'submitted', 'payment_pending', 'paid', 'verified', 'rejected']
    if (!valid.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' })
    }

    const [result] = await pool.query('UPDATE applications SET status = ? WHERE id = ?', [status, id])

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Application not found' })
    }

    return res.json({ success: true, message: 'Status updated' })
  } catch (err) {
    console.error('updateStatus error:', err)
    return res.status(500).json({ success: false, message: 'Failed to update status' })
  }
}

function safeParseArray(val) {
  if (Array.isArray(val)) return val
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

module.exports = {
  createApplication,
  getApplication,
  listApplications,
  updateStatus,
}