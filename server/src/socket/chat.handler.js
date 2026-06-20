const Message = require('../models/Message.model');
const Conversation = require('../models/Conversation.model');

const setupChatHandlers = (io, socket) => {
  socket.on('join-conversation', async ({ conversationId }) => {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.some(
      (p) => p.toString() === socket.userId
    )) {
      return socket.emit('error', { message: 'Access denied' });
    }
    socket.join(conversationId);
  });

  socket.on('leave-conversation', ({ conversationId }) => {
    socket.leave(conversationId);
  });

  socket.on('send-message', async (data) => {
    try {
      const { conversationId, content, messageType, file, replyTo } = data;

      const conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        return socket.emit('error', { message: 'Conversation not found' });
      }

      const message = await Message.create({
        conversation: conversationId,
        sender: socket.userId,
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

      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: message._id,
        lastMessageAt: new Date(),
      });

      io.to(conversationId).emit('new-message', populated);
    } catch (err) {
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  socket.on('edit-message', async ({ messageId, content }) => {
    try {
      const message = await Message.findOneAndUpdate(
        { _id: messageId, sender: socket.userId },
        { content, isEdited: true, editedAt: new Date() },
        { new: true }
      ).populate('sender', 'username firstName lastName profilePicture');

      if (message) {
        io.to(message.conversation.toString()).emit('message-edited', {
          messageId: message._id,
          content: message.content,
          isEdited: true,
          editedAt: message.editedAt,
        });
      }
    } catch (err) {
      socket.emit('error', { message: 'Failed to edit message' });
    }
  });

  socket.on('delete-message', async ({ messageId, forEveryone }) => {
    try {
      const message = await Message.findById(messageId);
      if (!message || message.sender.toString() !== socket.userId) {
        return socket.emit('error', { message: 'Unauthorized' });
      }

      if (forEveryone) {
        message.isDeleted = true;
        message.deletedAt = new Date();
        await message.save();
        io.to(message.conversation.toString()).emit('message-deleted', {
          messageId,
          conversationId: message.conversation,
          forEveryone: true,
        });
      } else {
        message.deletedFor.push(socket.userId);
        await message.save();
        socket.emit('message-deleted', {
          messageId,
          conversationId: message.conversation,
          forEveryone: false,
        });
      }
    } catch (err) {
      socket.emit('error', { message: 'Failed to delete message' });
    }
  });

  socket.on('message-read', async ({ conversationId, messageId }) => {
    try {
      const message = await Message.findByIdAndUpdate(
        messageId,
        { status: 'read', readAt: new Date() },
        { new: true }
      );

      if (message) {
        io.to(conversationId).emit('message-read', {
          messageId,
          userId: socket.userId,
          conversationId,
          readAt: message.readAt,
        });
      }
    } catch (err) {
      socket.emit('error', { message: 'Failed to mark as read' });
    }
  });

  socket.on('add-reaction', async ({ messageId, emoji }) => {
    try {
      const message = await Message.findById(messageId);
      if (!message) return socket.emit('error', { message: 'Message not found' });

      message.reactions = message.reactions.filter(
        (r) => r.user.toString() !== socket.userId
      );
      message.reactions.push({ user: socket.userId, emoji });
      await message.save();

      const populated = await Message.findById(messageId)
        .populate('reactions.user', 'username firstName lastName profilePicture');

      io.to(message.conversation.toString()).emit('new-reaction', {
        messageId,
        reactions: populated.reactions,
      });
    } catch (err) {
      socket.emit('error', { message: 'Failed to add reaction' });
    }
  });
};

module.exports = { setupChatHandlers };
