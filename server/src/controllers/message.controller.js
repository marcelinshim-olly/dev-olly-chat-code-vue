const Message = require('../models/Message.model');
const Conversation = require('../models/Conversation.model');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');
const { getIO } = require('../socket');

const sendMessage = asyncHandler(async (req, res) => {
  const { conversationId, content, messageType, file, replyTo } = req.body;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found');
  }

  if (!conversation.participants.some((p) => p.toString() === req.userId.toString())) {
    throw new ApiError(403, 'Access denied');
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: req.userId,
    content: content || '',
    messageType: messageType || 'text',
    file: file || undefined,
    replyTo: replyTo || undefined,
  });

  const populated = await Message.findById(message._id)
    .populate('sender', 'username firstName lastName profilePicture')
    .populate({
      path: 'replyTo',
      select: 'content sender messageType',
      populate: { path: 'sender', select: 'username firstName lastName' },
    });

  conversation.lastMessage = message._id;
  conversation.lastMessageAt = new Date();
  await conversation.save();

  getIO().to(conversationId).emit('new-message', populated);

  ApiResponse.success(res, { message: populated }, 'Message sent', 201);
});

const editMessage = asyncHandler(async (req, res) => {
  const { content } = req.body;

  const message = await Message.findOne({
    _id: req.params.id,
    sender: req.userId,
    isDeleted: false,
  });

  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  message.content = content;
  message.isEdited = true;
  message.editedAt = new Date();
  await message.save();

  getIO().to(message.conversation.toString()).emit('message-edited', {
    messageId: message._id,
    content: message.content,
    isEdited: true,
    editedAt: message.editedAt,
  });

  ApiResponse.success(res, { message }, 'Message edited');
});

const deleteMessage = asyncHandler(async (req, res) => {
  const { forEveryone } = req.body;

  const message = await Message.findOne({
    _id: req.params.id,
    sender: req.userId,
  });

  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  if (forEveryone) {
    message.isDeleted = true;
    message.deletedAt = new Date();
    await message.save();
    getIO().to(message.conversation.toString()).emit('message-deleted', {
      messageId: message._id,
      conversationId: message.conversation,
      forEveryone: true,
    });
  } else {
    message.deletedFor.push(req.userId);
    await message.save();
  }

  ApiResponse.success(res, null, 'Message deleted');
});

const addReaction = asyncHandler(async (req, res) => {
  const { emoji } = req.body;

  const message = await Message.findById(req.params.id);
  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  message.reactions = message.reactions.filter(
    (r) => r.user.toString() !== req.userId.toString()
  );
  message.reactions.push({ user: req.userId, emoji });
  await message.save();

  const populated = await Message.findById(message._id)
    .populate('reactions.user', 'username firstName lastName profilePicture');

  getIO().to(message.conversation.toString()).emit('new-reaction', {
    messageId: message._id,
    reactions: populated.reactions,
  });

  ApiResponse.success(res, { reactions: populated.reactions });
});

const removeReaction = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  message.reactions = message.reactions.filter(
    (r) => r.user.toString() !== req.userId.toString()
  );
  await message.save();

  getIO().to(message.conversation.toString()).emit('reaction-removed', {
    messageId: message._id,
    userId: req.userId,
  });

  ApiResponse.success(res, { reactions: message.reactions });
});

module.exports = {
  sendMessage,
  editMessage,
  deleteMessage,
  addReaction,
  removeReaction,
};
