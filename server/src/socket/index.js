const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { setupChatHandlers } = require('./chat.handler');
const { setupPresenceHandlers } = require('./presence.handler');
const { setupTypingHandlers } = require('./typing.handler');
const UserStatus = require('../models/UserStatus.model');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`[Socket] User connected: ${socket.userId}`);

    socket.join(socket.userId.toString());

    await UserStatus.findOneAndUpdate(
      { user: socket.userId },
      { isOnline: true, socketId: socket.id, lastActivity: new Date() },
      { upsert: true }
    );

    socket.broadcast.emit('user-online', { userId: socket.userId });

    setupChatHandlers(io, socket);
    setupPresenceHandlers(io, socket);
    setupTypingHandlers(io, socket);

    socket.on('disconnect', async () => {
      const lastSeen = new Date();
      await UserStatus.findOneAndUpdate(
        { user: socket.userId },
        { isOnline: false, socketId: null, lastSeen, lastActivity: lastSeen }
      );

      socket.broadcast.emit('user-offline', {
        userId: socket.userId,
        lastSeen,
      });

      console.log(`[Socket] User disconnected: ${socket.userId}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };
