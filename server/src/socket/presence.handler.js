const UserStatus = require('../models/UserStatus.model');

const setupPresenceHandlers = (io, socket) => {
  socket.on('user-online', async () => {
    await UserStatus.findOneAndUpdate(
      { user: socket.userId },
      { isOnline: true, socketId: socket.id, lastActivity: new Date() },
      { upsert: true }
    );
    socket.broadcast.emit('user-online', { userId: socket.userId });
  });

  socket.on('user-offline', async () => {
    const lastSeen = new Date();
    await UserStatus.findOneAndUpdate(
      { user: socket.userId },
      { isOnline: false, socketId: null, lastSeen, lastActivity: lastSeen }
    );
    socket.broadcast.emit('user-offline', {
      userId: socket.userId,
      lastSeen,
    });
  });
};

module.exports = { setupPresenceHandlers };
