const express = require('express')
const router = express.Router()

const {
  createApplication,
  getApplication,
  listApplications,
  updateStatus,
} = require('../Controller/Applicationcontroller')

const { upload } = require('../config/upload')
const { applicationRules, validate } = require('../middleware/validators')

// POST /api/applications  — submit the full form (multipart/form-data, includes resume file)
router.post('/', upload.single('resume'), applicationRules, validate, createApplication)

// GET /api/applications  — admin: list all (paginated, filter by status)
router.get('/', listApplications)

// GET /api/applications/:id — fetch single application
router.get('/:id', getApplication)

// PATCH /api/applications/:id/status — admin: update status
router.patch('/:id/status', updateStatus)

module.exports = router