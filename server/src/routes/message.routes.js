const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { sendMessageValidator, editMessageValidator } = require('../validators/message.validator');
const controller = require('../controllers/message.controller');

const router = Router();

router.post('/', authenticate, sendMessageValidator, validate, controller.sendMessage);
router.patch('/:id', authenticate, editMessageValidator, validate, controller.editMessage);
router.delete('/:id', authenticate, controller.deleteMessage);
router.post('/:id/reactions', authenticate, controller.addReaction);
router.delete('/:id/reactions', authenticate, controller.removeReaction);

module.exports = router;
