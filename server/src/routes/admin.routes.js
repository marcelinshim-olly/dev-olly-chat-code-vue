const { Router } = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const controller = require('../controllers/admin.controller');

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', controller.getStats);
router.get('/users', controller.getAdminUsers);
router.get('/conversations', controller.getAdminConversations);
router.post('/broadcast', controller.broadcastMessage);
router.get('/files', controller.getAdminFiles);
router.post('/users/:id/reset-password', controller.adminResetPassword);

module.exports = router;
