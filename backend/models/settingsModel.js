const { pool } = require('../config/db')

async function getSetting(key, fallback = null) {
  const [rows] = await pool.query(
    'SELECT setting_value FROM settings WHERE setting_key = ? LIMIT 1',
    [key]
  )
  if (rows.length === 0) return fallback
  return rows[0].setting_value
}

async function setSetting(key, value) {
  await pool.query(
    `INSERT INTO settings (setting_key, setting_value)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    [key, String(value)]
  )
  return value
}

// Convenience helpers specific to the application fee
async function getApplicationFeePaise() {
  const val = await getSetting('application_fee_paise', '49900')
  return parseInt(val, 10)
}

async function setApplicationFeePaise(paise) {
  const intVal = parseInt(paise, 10)
  if (Number.isNaN(intVal) || intVal < 100) {
    throw new Error('Fee must be a valid amount in paise, minimum ₹1 (100 paise)')
  }
  await setSetting('application_fee_paise', intVal)
  return intVal
}

module.exports = {
  getSetting,
  setSetting,
  getApplicationFeePaise,
  setApplicationFeePaise,
}