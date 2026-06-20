const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const controller = require('../controllers/notification.controller');

const router = Router();

router.get('/', authenticate, controller.getNotifications);
router.patch('/read-all', authenticate, controller.markAllAsRead);
router.patch('/:id/read', authenticate, controller.markAsRead);
router.delete('/:id', authenticate, controller.deleteNotification);

module.exports = router;
