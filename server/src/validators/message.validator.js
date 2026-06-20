const { body } = require('express-validator');

const sendMessageValidator = [
  body('conversationId')
    .isMongoId().withMessage('Invalid conversation ID'),
  body('content')
    .optional()
    .trim()
    .isLength({ max: 5000 }).withMessage('Message too long'),
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'video', 'file']).withMessage('Invalid message type'),
];

const editMessageValidator = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 5000 }).withMessage('Content required'),
];

module.exports = {
  sendMessageValidator,
  editMessageValidator,
};
