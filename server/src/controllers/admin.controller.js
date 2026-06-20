const User = require('../models/User.model');
const Message = require('../models/Message.model');
const Conversation = require('../models/Conversation.model');
const Notification = require('../models/Notification.model');
const FileUpload = require('../models/FileUpload.model');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');
const { getIO } = require('../socket');

const getStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    pendingUsers,
    totalMessages,
    totalConversations,
    totalFiles,
    recentRegistrations,
    recentMessages,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: 'active' }),
    User.countDocuments({ status: 'pending' }),
    Message.countDocuments({ isDeleted: false }),
    Conversation.countDocuments({ isActive: true }),
    FileUpload.countDocuments({ isDeleted: false }),
    User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    }),
    Message.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }),
  ]);

  const onlineUsers = await User.countDocuments({ isOnline: true });

  ApiResponse.success(res, {
    totalUsers,
    activeUsers,
    pendingUsers,
    onlineUsers,
    totalMessages,
    totalConversations,
    totalFiles,
    recentRegistrations,
    recentMessages,
  });
});

const broadcastMessage = asyncHandler(async (req, res) => {
  const { title, message } = req.body;

  if (!title || !message) {
    throw new ApiError(400, 'Title and message are required');
  }

  const users = await User.find({ status: 'active' }).select('_id');

  const notifications = users.map((user) => ({
    recipient: user._id,
    type: 'broadcast',
    title,
    message,
    data: { broadcast: true, sentBy: req.userId },
  }));

  await Notification.insertMany(notifications);

  for (const user of users) {
    try {
      getIO().to(user._id.toString()).emit('broadcast', {
        title,
        message,
        sender: {
          _id: req.user._id,
          firstName: req.user.firstName,
          lastName: req.user.lastName,
        },
      });
    } catch (e) { }
  }

  ApiResponse.success(res, {
    recipientCount: users.length,
  }, `Broadcast sent to ${users.length} users`);
});

const getAdminUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, search, role } = req.query;
  const query = {};

  if (status) query.status = status;
  if (role) query.role = role;
  if (search) {
    const regex = new RegExp(search, 'i');
    query.$or = [
      { username: regex },
      { firstName: regex },
      { lastName: regex },
      { email: regex },
    ];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  ApiResponse.paginated(res, { users }, total, Number(page), Number(limit));
});

const getAdminConversations = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  const total = await Conversation.countDocuments({ isActive: true });
  const conversations = await Conversation.find({ isActive: true })
    .populate('participants', 'username firstName lastName email profilePicture')
    .populate({
      path: 'lastMessage',
      select: 'content messageType createdAt',
    })
    .sort({ lastMessageAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  ApiResponse.paginated(res, { conversations }, total, Number(page), Number(limit));
});

const adminResetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const user = await User.findById(req.params.id).select('+password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.password = password;
  user.refreshToken = null;
  await user.save();

  await Notification.create({
    recipient: user._id,
    type: 'password_reset',
    title: 'Password Reset',
    message: 'Your password has been reset by an administrator.',
  });

  ApiResponse.success(res, null, 'Password reset successfully');
});

const getAdminFiles = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, fileType } = req.query;
  const query = { isDeleted: false };

  if (fileType) query.fileType = fileType;

  const total = await FileUpload.countDocuments(query);
  const files = await FileUpload.find(query)
    .populate('uploadedBy', 'username firstName lastName email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  ApiResponse.paginated(res, { files }, total, Number(page), Number(limit));
});

module.exports = {
  getStats,
  broadcastMessage,
  getAdminUsers,
  getAdminConversations,
  adminResetPassword,
  getAdminFiles,
};
