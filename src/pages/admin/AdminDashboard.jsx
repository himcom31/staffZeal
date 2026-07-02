import { useEffect, useState } from 'react'
import {
  adminGetStats,
  adminListApplications,
  adminGetApplication,
  adminGetFee,
  adminUpdateFee,
} from '../../api'
import { useAdminAuth } from '../../admin-components/AdminAuth'
import styles from './AdminDashboard.module.css'

export default function AdminDashboard() {
  const { logout } = useAdminAuth()
  const [stats, setStats] = useState(null)
  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [fee, setFee] = useState('')
  const [feeInput, setFeeInput] = useState('')
  const [feeSaving, setFeeSaving] = useState(false)
  const [feeMsg, setFeeMsg] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadAll() {
    setLoading(true)
    try {
      const [statsRes, appsRes, feeRes] = await Promise.all([
        adminGetStats(),
        adminListApplications({ search, status: statusFilter }),
        adminGetFee(),
      ])
      setStats(statsRes.stats)
      setApplications(appsRes.applications)
      setFee(feeRes.fee.rupees)
      setFeeInput(feeRes.fee.rupees)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, []) // eslint-disable-line

  useEffect(() => {
    const t = setTimeout(() => loadAll(), 300)
    return () => clearTimeout(t)
  }, [search, statusFilter]) // eslint-disable-line

  async function handleFeeSave() {
    setFeeSaving(true)
    setFeeMsg('')
    try {
      const res = await adminUpdateFee(feeInput)
      setFee(res.fee.rupees)
      setFeeMsg('✅ Price updated successfully')
    } catch (err) {
      setFeeMsg(`❌ ${err.message}`)
    } finally {
      setFeeSaving(false)
      setTimeout(() => setFeeMsg(''), 3000)
    }
  }

  async function openDetail(id) {
    try {
      const res = await adminGetApplication(id)
      setSelected(res)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.logo}>StaffZeal Admin</h1>
        </div>
        <button className={styles.logoutBtn} onClick={logout}>Logout</button>
      </header>

      <div className={styles.container}>
        {/* Stats */}
        {stats && (
          <div className={styles.statsGrid}>
            <StatCard label="Total Applications" value={stats.total} />
            <StatCard label="Paid" value={stats.paid} accent="#10B981" />
            <StatCard label="Pending" value={stats.pending} accent="#F59E0B" />
            <StatCard label="Total Revenue" value={`₹${stats.revenueRupees.toLocaleString('en-IN')}`} accent="#1E1B4B" />
          </div>
        )}

        {/* Price setting */}
        <div className={styles.feeCard}>
          <h2 className={styles.cardTitle}>Application Fee</h2>
          <p className={styles.cardSub}>Current price shown to candidates at checkout: <strong>₹{fee}</strong></p>
          <div className={styles.feeRow}>
            <span className={styles.rupeeSign}>₹</span>
            <input
              className={styles.feeInput}
              type="number"
              min="1"
              value={feeInput}
              onChange={(e) => setFeeInput(e.target.value)}
            />
            <button className={styles.feeBtn} onClick={handleFeeSave} disabled={feeSaving}>
              {feeSaving ? 'Saving…' : 'Update Price'}
            </button>
          </div>
          {feeMsg && <div className={styles.feeMsg}>{feeMsg}</div>}
        </div>

        {/* Applications table */}
        <div className={styles.tableCard}>
          <div className={styles.tableHead}>
            <h2 className={styles.cardTitle}>Applications</h2>
            <div className={styles.filters}>
              <input
                className={styles.searchInput}
                placeholder="Search name, email, phone…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className={styles.statusSelect}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="submitted">Submitted</option>
                <option value="payment_pending">Payment Pending</option>
                <option value="paid">Paid</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className={styles.empty}>Loading…</div>
          ) : applications.length === 0 ? (
            <div className={styles.empty}>No applications found</div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>City</th>
                    <th>Status</th>
                    <th>Applied On</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td>{app.fname} {app.lname}</td>
                      <td>{app.phone}</td>
                      <td>{app.email}</td>
                      <td>{app.city}</td>
                      <td>
                        <span className={`${styles.badge} ${app.status === 'paid' ? styles.badgePaid : styles.badgePending}`}>
                          {app.status}
                        </span>
                      </td>
                      <td>{new Date(app.created_at).toLocaleDateString('en-IN')}</td>
                      <td>
                        <button className={styles.viewBtn} onClick={() => openDetail(app.id)}>View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selected && <DetailModal data={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function StatCard({ label, value, accent = '#64748B' }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statValue} style={{ color: accent }}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  )
}

function DetailModal({ data, onClose }) {
  const a = data.application
  const payment = data.payments?.[0]

  const fields = [
    ['Full Name', `${a.fname} ${a.lname}`],
    ['Phone', a.phone],
    ['Email', a.email],
    ['Date of Birth', a.dob],
    ['Gender', a.gender],
    ['Marital Status', a.marital],
    ['City', a.city],
    ['Pincode', a.pincode],
    ['Address', a.address],
    ['Qualification', a.qualification],
    ['Stream', a.stream],
    ['College', a.college],
    ['Passing Year', a.passyear],
    ['Percentage / CGPA', a.percentage],
    ['Employment Status', a.empstatus],
    ['Experience', a.exp_years],
    ['Company', a.company],
    ['Designation', a.designation],
    ['Current CTC', a.ctc],
    ['Skills', a.skills],
    ['Job Type', a.jobtype],
    ['Work Mode', a.workmode],
    ['Industries', a.industries],
    ['Preferred Location', a.pref_location],
    ['Expected Salary', a.expected_ctc],
    ['Notice Period', a.notice],
    ['Willing to Relocate', a.relocate],
    ['Source', a.source],
    ['Additional Info', a.extra],
    ['Status', a.status],
    ['Applied On', new Date(a.created_at).toLocaleString('en-IN')],
  ]

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHead}>
          <h2>{a.fname} {a.lname}</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {payment && (
          <div className={styles.paymentBox}>
            <strong>Payment:</strong> ₹{(payment.amount_paise / 100).toLocaleString('en-IN')} • {payment.status} •{' '}
            {payment.razorpay_payment_id}
          </div>
        )}

        <div className={styles.detailGrid}>
          {fields.map(([label, value]) => (
            <div key={label} className={styles.detailRow}>
              <span className={styles.detailLabel}>{label}</span>
              <span className={styles.detailValue}>{value || '—'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}