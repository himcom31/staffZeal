function errorHandler(err, req, res, next) {
  console.error('🔥 Unhandled error:', err)

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large. Max size is 5 MB.' })
  }

  // Multer file type error (thrown manually in upload.js)
  if (err.message && err.message.includes('Only PDF, DOC')) {
    return res.status(400).json({ success: false, message: err.message })
  }

  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  })
}

function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Route not found' })
}

module.exports = { errorHandler, notFound }