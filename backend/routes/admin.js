const express = require('express')
const router = express.Router()

const { protect } = require('../middleware/auth')
const { login, verifyToken } = require('../Controller/authController')
const { getFeeForAdmin, updateFee } = require('../Controller/settingsController')
const { listApplications, getApplicationDetail, getStats } = require('../Controller/adminApplicationController')

// PUBLIC
router.post('/login', login)

// PROTECTED — every route below requires a valid admin JWT
router.use(protect)

router.get('/verify', verifyToken)
router.get('/stats', getStats)
router.get('/applications', listApplications)
router.get('/applications/:id', getApplicationDetail)
router.get('/settings/fee', getFeeForAdmin)
router.put('/settings/fee', updateFee)

module.exports = router