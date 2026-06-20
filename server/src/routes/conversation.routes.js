const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createConversationValidator } = require('../validators/conversation.validator');
const controller = require('../controllers/conversation.controller');

const router = Router();

router.get('/', authenticate, controller.getConversations);
router.post('/', authenticate, createConversationValidator, validate, controller.createConversation);
router.get('/:id', authenticate, controller.getConversation);
router.delete('/:id', authenticate, controller.deleteConversation);
router.get('/:id/messages', authenticate, controller.getConversationMessages);
router.patch('/:id/read', authenticate, controller.markAsRead);

module.exports = router;
