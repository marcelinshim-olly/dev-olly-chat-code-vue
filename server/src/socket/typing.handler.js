const setupTypingHandlers = (io, socket) => {
  socket.on('typing-start', ({ conversationId }) => {
    socket.to(conversationId).emit('typing', {
      conversationId,
      userId: socket.userId,
    });
  });

  socket.on('typing-stop', ({ conversationId }) => {
    socket.to(conversationId).emit('stop-typing', {
      conversationId,
      userId: socket.userId,
    });
  });
};

module.exports = { setupTypingHandlers };
