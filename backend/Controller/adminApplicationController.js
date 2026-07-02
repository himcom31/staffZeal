const { pool } = require('../config/db')

// GET /api/admin/applications
async function listApplications(req, res, next) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query
    const offset = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10)

    let where = []
    let params = []

    if (status) {
      where.push('a.status = ?')
      params.push(status)
    }

    if (search) {
      where.push('(a.fname LIKE ? OR a.lname LIKE ? OR a.email LIKE ? OR a.phone LIKE ?)')
      const term = `%${search}%`
      params.push(term, term, term, term)
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : ''

    const [rows] = await pool.query(
      `SELECT
         a.id, a.fname, a.lname, a.phone, a.email, a.city,
         a.qualification, a.empstatus, a.designation, a.company,
         a.jobtype, a.expected_ctc, a.status, a.created_at,
         p.razorpay_payment_id, p.amount_paise, p.status AS payment_status, p.created_at AS paid_at
       FROM applications a
       LEFT JOIN payments p ON p.application_id = a.id AND p.status = 'paid'
       ${whereClause}
       ORDER BY a.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), offset]
    )

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM applications a ${whereClause}`,
      params
    )

    res.json({
      success: true,
      total: countRows[0].total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      applications: rows,
    })
  } catch (err) {
    next(err)
  }
}

// GET /api/admin/applications/:id
async function getApplicationDetail(req, res, next) {
  try {
    const { id } = req.params

    const [appRows] = await pool.query('SELECT * FROM applications WHERE id = ?', [id])
    if (appRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found' })
    }

    const [paymentRows] = await pool.query(
      'SELECT * FROM payments WHERE application_id = ? ORDER BY created_at DESC',
      [id]
    )

    res.json({
      success: true,
      application: appRows[0],
      payments: paymentRows,
    })
  } catch (err) {
    next(err)
  }
}

// GET /api/admin/stats
async function getStats(req, res, next) {
  try {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM applications')
    const [[{ paid }]] = await pool.query("SELECT COUNT(*) AS paid FROM applications WHERE status = 'paid'")
    const [[{ pending }]] = await pool.query("SELECT COUNT(*) AS pending FROM applications WHERE status != 'paid'")
    const [[{ revenue }]] = await pool.query(
      "SELECT COALESCE(SUM(amount_paise), 0) AS revenue FROM payments WHERE status = 'paid'"
    )

    res.json({
      success: true,
      stats: { total, paid, pending, revenuePaise: revenue, revenueRupees: revenue / 100 },
    })
  } catch (err) {
    next(err)
  }
}

module.exports = { listApplications, getApplicationDetail, getStats }