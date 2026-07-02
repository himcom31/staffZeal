const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { v4: uuidv4 } = require('uuid')

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads/resumes'

// Ensure upload directory exists
const fullDir = path.join(__dirname, '..', UPLOAD_DIR)
if (!fs.existsSync(fullDir)) {
  fs.mkdirSync(fullDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, fullDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const unique = `${Date.now()}-${uuidv4().slice(0, 8)}${ext}`
    cb(null, unique)
  },
})

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Only PDF, DOC, and DOCX files are allowed'), false)
  }
}

const maxSize = (parseInt(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxSize },
})

module.exports = { upload, UPLOAD_DIR }