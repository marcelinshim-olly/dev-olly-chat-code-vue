const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
};

const USER_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  DEACTIVATED: 'deactivated',
};

const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  FILE: 'file',
  SYSTEM: 'system',
};

const MESSAGE_STATUS = {
  SENDING: 'sending',
  SENT: 'sent',
  DELIVERED: 'delivered',
  READ: 'read',
  FAILED: 'failed',
};

const CONVERSATION_TYPES = {
  DIRECT: 'direct',
  GROUP: 'group',
};

const FILE_TYPES = {
  IMAGE: 'image',
  VIDEO: 'video',
  DOCUMENT: 'document',
  OTHER: 'other',
};

const NOTIFICATION_TYPES = {
  NEW_USER_REGISTERED: 'new_user_registered',
  ACCOUNT_ACTIVATED: 'account_activated',
  ACCOUNT_SUSPENDED: 'account_suspended',
  NEW_MESSAGE: 'new_message',
  BROADCAST: 'broadcast',
  PASSWORD_RESET: 'password_reset',
  PROFILE_UPDATE: 'profile_update',
};

const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'application/zip',
  'application/x-rar-compressed',
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB

module.exports = {
  ROLES,
  USER_STATUS,
  MESSAGE_TYPES,
  MESSAGE_STATUS,
  CONVERSATION_TYPES,
  FILE_TYPES,
  NOTIFICATION_TYPES,
  ALLOWED_FILE_TYPES,
  MAX_FILE_SIZE,
  MAX_IMAGE_SIZE,
};
