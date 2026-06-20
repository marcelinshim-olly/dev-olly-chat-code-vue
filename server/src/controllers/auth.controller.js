const User = require('../models/User.model');
const Notification = require('../models/Notification.model');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/generateToken');
const { getIO } = require('../socket');

const register = asyncHandler(async (req, res) => {
  const { username, email, password, firstName, lastName } = req.body;

  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });
  if (existingUser) {
    throw new ApiError(409, existingUser.email === email
      ? 'Email already registered'
      : 'Username already taken');
  }

  const userCount = await User.countDocuments();
  const role = userCount === 0 ? 'admin' : 'user';
  const status = role === 'admin' ? 'active' : 'pending';

  const user = await User.create({
    username,
    email,
    password,
    firstName,
    lastName,
    role,
    status,
  });

  if (role === 'user') {
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      const notification = await Notification.create({
        recipient: admin._id,
        type: 'new_user_registered',
        title: 'New User Registration',
        message: `${user.firstName} ${user.lastName} (@${user.username}) has registered and is awaiting approval.`,
        data: { userId: user._id },
      });

      try {
        getIO().to(admin._id.toString()).emit('new-notification', notification);
      } catch (e) { }
    }
  }

  ApiResponse.success(res, { user }, role === 'admin'
    ? 'Admin account created successfully'
    : 'Registration successful. Awaiting admin approval.', 201);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.status === 'pending') {
    throw new ApiError(403, 'Account pending admin approval');
  }
  if (user.status === 'suspended') {
    throw new ApiError(403, 'Account suspended. Contact admin.');
  }
  if (user.status === 'deactivated') {
    throw new ApiError(403, 'Account deactivated');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id, user.role);

  user.refreshToken = refreshToken;
  user.isOnline = true;
  user.lastSeen = new Date();
  await user.save();

  ApiResponse.success(res, {
    accessToken,
    refreshToken,
    user: user.toJSON(),
  }, 'Login successful');
});

const logout = asyncHandler(async (req, res) => {
  req.user.isOnline = false;
  req.user.lastSeen = new Date();
  req.user.refreshToken = null;
  await req.user.save();

  ApiResponse.success(res, null, 'Logged out successfully');
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token required');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const user = await User.findById(decoded.userId).select('+refreshToken');
  if (!user || user.refreshToken !== refreshToken) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const newAccessToken = generateAccessToken(user._id, user.role);
  const newRefreshToken = generateRefreshToken(user._id, user.role);

  user.refreshToken = newRefreshToken;
  await user.save();

  ApiResponse.success(res, {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  });
});

const getMe = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { user: req.user });
});

const updateMe = asyncHandler(async (req, res) => {
  const allowed = ['firstName', 'lastName', 'bio', 'phone'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  }

  const user = await User.findByIdAndUpdate(req.userId, updates, {
    new: true,
    runValidators: true,
  });

  ApiResponse.success(res, { user }, 'Profile updated');
});

module.exports = {
  register,
  login,
  logout,
  refresh,
  getMe,
  updateMe,
};
