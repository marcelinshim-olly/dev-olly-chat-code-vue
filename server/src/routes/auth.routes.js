const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimiter.middleware');
const { registerValidator, loginValidator, refreshTokenValidator } = require('../validators/auth.validator');
const { updateProfileValidator } = require('../validators/user.validator');
const controller = require('../controllers/auth.controller');

const router = Router();

router.post('/register', authLimiter, registerValidator, validate, controller.register);
router.post('/login', authLimiter, loginValidator, validate, controller.login);
router.post('/logout', authenticate, controller.logout);
router.post('/refresh', refreshTokenValidator, validate, controller.refresh);
router.get('/me', authenticate, controller.getMe);
router.patch('/me', authenticate, updateProfileValidator, validate, controller.updateMe);

module.exports = router;
