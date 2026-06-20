const Conversation = require('../models/Conversation.model');
const Message = require('../models/Message.model');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');

const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.userId,
    isActive: true,
  })
    .populate('participants', 'username firstName lastName profilePicture isOnline lastSeen')
    .populate({
      path: 'lastMessage',
      select: 'content messageType createdAt sender file',
      populate: { path: 'sender', select: 'username firstName lastName' },
    })
    .sort({ lastMessageAt: -1 });

  ApiResponse.success(res, { conversations });
});

const getConversation = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id)
    .populate('participants', 'username firstName lastName profilePicture isOnline lastSeen')
    .populate({
      path: 'lastMessage',
      select: 'content messageType createdAt sender',
      populate: { path: 'sender', select: 'username firstName lastName' },
    });

  if (!conversation) {
    throw new ApiError(404, 'Conversation not found');
  }

  if (!conversation.participants.some((p) => p._id.toString() === req.userId.toString())) {
    throw new ApiError(403, 'Access denied');
  }

  ApiResponse.success(res, { conversation });
});

const createConversation = asyncHandler(async (req, res) => {
  const { participantId } = req.body;

  if (participantId === req.userId.toString()) {
    throw new ApiError(400, 'Cannot create conversation with yourself');
  }

  const existingConversation = await Conversation.findOne({
    type: 'direct',
    participants: { $all: [req.userId, participantId], $size: 2 },
    isActive: true,
  }).populate('participants', 'username firstName lastName profilePicture isOnline lastSeen');

  if (existingConversation) {
    return ApiResponse.success(res, { conversation: existingConversation });
  }

  const conversation = await Conversation.create({
    participants: [req.userId, participantId],
    type: 'direct',
    createdBy: req.userId,
  });

  const populated = await Conversation.findById(conversation._id)
    .populate('participants', 'username firstName lastName profilePicture isOnline lastSeen');

  ApiResponse.success(res, { conversation: populated }, 'Conversation created', 201);
});

const deleteConversation = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found');
  }

  conversation.isActive = false;
  await conversation.save();

  ApiResponse.success(res, null, 'Conversation deleted');
});

const getConversationMessages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;

  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found');
  }

  if (!conversation.participants.some((p) => p.toString() === req.userId.toString())) {
    throw new ApiError(403, 'Access denied');
  }

  const query = {
    conversation: req.params.id,
    isDeleted: false,
    deletedFor: { $ne: req.userId },
  };

  const total = await Message.countDocuments(query);
  const messages = await Message.find(query)
    .populate('sender', 'username firstName lastName profilePicture')
    .populate({
      path: 'replyTo',
      select: 'content sender messageType',
      populate: { path: 'sender', select: 'username firstName lastName' },
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  ApiResponse.paginated(res, { messages: messages.reverse() }, total, Number(page), Number(limit));
});

const markAsRead = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found');
  }

  await Message.updateMany(
    {
      conversation: req.params.id,
      sender: { $ne: req.userId },
      status: { $ne: 'read' },
    },
    { status: 'read', readAt: new Date() }
  );

  ApiResponse.success(res, null, 'Marked as read');
});

module.exports = {
  getConversations,
  getConversation,
  createConversation,
  deleteConversation,
  getConversationMessages,
  markAsRead,
};
