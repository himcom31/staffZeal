const jwt = require('jsonwebtoken')

// Single hardcoded admin via .env — simple, no separate admin table needed.
// ADMIN_USERNAME, ADMIN_PASSWORD, JWT_SECRET must be set in .env

async function login(req, res) {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' })
  }

  const validUser = username === process.env.ADMIN_USERNAME
  const validPass = password === process.env.ADMIN_PASSWORD

  if (!validUser || !validPass) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' })
  }

  const token = jwt.sign(
    { role: 'admin', username },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  )

  return res.json({
    success: true,
    token,
    expiresIn: '12h',
  })
}

// Used by frontend to check if a stored token is still valid on page load
async function verifyToken(req, res) {
  // If this handler runs, the `protect` middleware already validated the token
  return res.json({ success: true, admin: req.admin })
}

module.exports = { login, verifyToken }