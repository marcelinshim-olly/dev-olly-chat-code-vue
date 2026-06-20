const { body } = require('express-validator');

const updateProfileValidator = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('First name too long'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Last name too long'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Bio too long'),
  body('phone')
    .optional()
    .trim(),
];

const adminCreateUserValidator = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
  body('email')
    .trim()
    .isEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName')
    .trim()
    .isLength({ min: 1 }).withMessage('First name required'),
  body('lastName')
    .trim()
    .isLength({ min: 1 }).withMessage('Last name required'),
];

module.exports = {
  updateProfileValidator,
  adminCreateUserValidator,
};
