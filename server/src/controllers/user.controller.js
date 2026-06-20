const User = require('../models/User.model');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');
const { cloudinary } = require('../config/cloudinary');
const { getIO } = require('../socket');

const searchUsers = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) {
    return ApiResponse.success(res, { users: [] });
  }

  const regex = new RegExp(q, 'i');
  const users = await User.find({
    _id: { $ne: req.userId },
    status: 'active',
    $or: [
      { username: regex },
      { firstName: regex },
      { lastName: regex },
      { email: regex },
    ],
  }).select('username firstName lastName profilePicture isOnline lastSeen')
    .limit(20);

  ApiResponse.success(res, { users });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  ApiResponse.success(res, { user });
});

const uploadProfilePicture = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No file uploaded');
  }

  const user = await User.findById(req.userId);
  if (user.profilePicturePublicId) {
    await cloudinary.uploader.destroy(user.profilePicturePublicId);
  }

  user.profilePicture = req.file.path;
  user.profilePicturePublicId = req.file.filename;
  await user.save();

  ApiResponse.success(res, {
    profilePicture: user.profilePicture,
  }, 'Profile picture updated');
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['active', 'suspended', 'deactivated', 'pending'];
  if (!validStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid status');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  try {
    getIO().emit('user-status-changed', {
      userId: user._id,
      status: user.status,
    });
  } catch (e) { }

  ApiResponse.success(res, { user }, `User ${status}`);
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user.profilePicturePublicId) {
    await cloudinary.uploader.destroy(user.profilePicturePublicId);
  }

  await User.findByIdAndDelete(req.params.id);

  ApiResponse.success(res, null, 'User deleted');
});

const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;
  const query = {};

  if (status) {
    query.status = status;
  }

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

module.exports = {
  searchUsers,
  getUserById,
  uploadProfilePicture,
  updateUserStatus,
  deleteUser,
  getAllUsers,
};
