const { body } = require('express-validator');

const registerValidator = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .trim()
    .isEmail().withMessage('Valid email required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and number'),
  body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('First name required')
    .isAlpha('en-US', { ignore: ' -' }).withMessage('First name must contain only letters'),
  body('lastName')
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Last name required')
    .isAlpha('en-US', { ignore: ' -' }).withMessage('Last name must contain only letters'),
];

const loginValidator = [
  body('email')
    .trim()
    .isEmail().withMessage('Valid email required')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

const refreshTokenValidator = [
  body('refreshToken')
    .notEmpty().withMessage('Refresh token required'),
];

module.exports = {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
};
