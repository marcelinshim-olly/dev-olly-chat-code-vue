const Notification = require('../models/Notification.model');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');

const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, unreadOnly } = req.query;
  const query = { recipient: req.userId };

  if (unreadOnly === 'true') {
    query.isRead = false;
  }

  const total = await Notification.countDocuments(query);
  const notifications = await Notification.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const unreadCount = await Notification.countDocuments({
    recipient: req.userId,
    isRead: false,
  });

  ApiResponse.paginated(res, { notifications, unreadCount }, total, Number(page), Number(limit));
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!notification) {
    return ApiResponse.error(res, 'Notification not found', 404);
  }

  ApiResponse.success(res, { notification }, 'Marked as read');
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );

  ApiResponse.success(res, null, 'All notifications marked as read');
});

const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.userId,
  });

  if (!notification) {
    return ApiResponse.error(res, 'Notification not found', 404);
  }

  ApiResponse.success(res, null, 'Notification deleted');
});

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
