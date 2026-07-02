const express = require('express')
const router = express.Router()
const { getPublicFee } = require('../Controller/settingsController')

// GET /api/settings/fee — public, used by Step7Payment to show current price
router.get('/fee', getPublicFee)

module.exports = router