const { body } = require('express-validator');

const createConversationValidator = [
  body('participantId')
    .isMongoId().withMessage('Invalid participant ID'),
];

module.exports = {
  createConversationValidator,
};
