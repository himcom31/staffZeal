const { getApplicationFeePaise, setApplicationFeePaise } = require('../models/settingsModel')

// PUBLIC — used by the application form to show the current fee before payment
async function getPublicFee(req, res, next) {
  try {
    const paise = await getApplicationFeePaise()
    res.json({
      success: true,
      fee: {
        paise,
        rupees: paise / 100,
      },
    })
  } catch (err) {
    next(err)
  }
}

// ADMIN ONLY — fetch current fee for the settings form
async function getFeeForAdmin(req, res, next) {
  try {
    const paise = await getApplicationFeePaise()
    res.json({ success: true, fee: { paise, rupees: paise / 100 } })
  } catch (err) {
    next(err)
  }
}

// ADMIN ONLY — update the fee
async function updateFee(req, res, next) {
  try {
    const { rupees } = req.body

    if (rupees === undefined || rupees === null || isNaN(rupees) || Number(rupees) <= 0) {
      return res.status(400).json({ success: false, message: 'Enter a valid amount in rupees' })
    }

    const paise = Math.round(Number(rupees) * 100)
    const saved = await setApplicationFeePaise(paise)

    res.json({
      success: true,
      message: 'Application fee updated successfully',
      fee: { paise: saved, rupees: saved / 100 },
    })
  } catch (err) {
    next(err)
  }
}

module.exports = { getPublicFee, getFeeForAdmin, updateFee }