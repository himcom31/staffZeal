const { body, validationResult } = require('express-validator')

const applicationRules = [
  body('fname').trim().notEmpty().withMessage('First name is required'),
  body('lname').trim().notEmpty().withMessage('Last name is required'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[+]?[\d\s-]{10,15}$/).withMessage('Enter a valid phone number'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Enter a valid email address'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('pincode')
    .optional({ checkFalsy: true })
    .matches(/^\d{6}$/).withMessage('Pin code must be 6 digits'),
]

function validate(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    })
  }
  next()
}

module.exports = { applicationRules, validate }