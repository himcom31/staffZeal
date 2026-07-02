require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')
const path = require('path')

const { testConnection } = require('./config/db')
const { verifyMailer } = require('./config/mailer')

const app = express()
const PORT = process.env.PORT || 5000

// ── Security & logging ──
app.use(helmet({ crossOriginResourcePolicy: false })) // allow resume files to be served
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))

// ── CORS — only allow your frontend origin ──
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))

// ── Rate limiting — protect against abuse ──
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
})
app.use('/api/', apiLimiter)

// ── Body parsing ──
// IMPORTANT: Razorpay webhook needs the RAW body for signature verification,
// so capture it before JSON parsing kicks in.
app.use(express.json({
  limit: '50mb',
  verify: (req, res, buf) => { req.rawBody = buf }
}))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

// ── Static file serving for uploaded resumes ──
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: '30d', etag: true, lastModified: true, immutable: true
}))

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'StaffZeal API is running', timestamp: new Date().toISOString() })
})

// ── Routes — dynamic loader (try/catch) ──
const routes = [
  ['/api/applications', './routes/applications.js'],
  ['/api/payments', './routes/payments.js'],
  ['/api/admin', './routes/admin.js'],
  ['/api/settings', './routes/settings.js'],
]

for (const [path_, file] of routes) {
  try {
    app.use(path_, require(file))
    console.log(`✅ Loaded: ${file}`)
  } catch (e) {
    console.error(`❌ FAILED: ${file} →`, e.message)
  }
}

// ── 404 + Error handling ──
const { errorHandler, notFound } = require('./middleware/errorHandler')
app.use(notFound)
app.use(errorHandler)

// ── Frontend static build ──
const frontendDist = path.join(__dirname, '../dist')
app.use(express.static(frontendDist))
app.use((req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'))
})

// ── Start server ──
async function start() {
  await testConnection()
  await verifyMailer()
  app.listen(PORT, () => {
    console.log(`🚀 StaffZeal API running on http://localhost:${PORT}`)
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`)
    console.log(`   CORS allowed origin: ${process.env.CLIENT_URL || 'http://localhost:5173'}`)
  })
}

start()