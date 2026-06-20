# devOlly — Complete System Architecture

## Table of Contents
1. System Architecture
2. Folder Structure
3. Database Schemas
4. REST API Endpoints
5. Socket.io Events
6. Vue.js Page Structure
7. Backend Architecture
8. Authentication Flow
9. Admin Workflow
10. User Workflow
11. Development Roadmap
12. Production Deployment Guide
13. Dependencies
14. Sample Code Snippets

---

## 1. System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Browser)                      │
│  ┌───────────────────────────────────────────────────┐   │
│  │              Vue.js 3 SPA                          │   │
│  │  ┌───────┐ ┌───────┐ ┌────────┐ ┌────────────┐   │   │
│  │  │Router │ │Pinia  │ │Axios   │ │Socket.io   │   │   │
│  │  │       │ │Stores │ │(REST)  │ │Client      │   │   │
│  │  └───────┘ └───────┘ └────────┘ └────────────┘   │   │
│  └───────────────────────────────────────────────────┘   │
└──────────────────────┬────────────────────────────────────┘
                       │ HTTPS / WSS
                       │
┌──────────────────────┴────────────────────────────────────┐
│                   NGINX (Reverse Proxy)                    │
│              ┌──────────────────────────┐                  │
│              │  Rate Limiting / SSL     │                  │
│              └──────────────────────────┘                  │
└──────────────────────┬────────────────────────────────────┘
                       │
┌──────────────────────┴────────────────────────────────────┐
│              EXPRESS.JS SERVER (Node.js)                   │
│                                                           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐  │
│  │  Auth    │ │  Users   │ │  Chat    │ │  Admin     │  │
│  │  Module  │ │  Module  │ │  Module  │ │  Module    │  │
│  └──────────┘ └──────────┘ └──────────┘ └────────────┘  │
│                                                           │
│  ┌────────────────────────────────────────────────────┐  │
│  │          Socket.io Server (Redis Adapter)          │  │
│  └────────────────────────────────────────────────────┘  │
└──────┬─────────────────────────────────────┬─────────────┘
       │                                     │
       ▼                                     ▼
┌──────────────┐                  ┌──────────────────┐
│   MongoDB    │                  │    Cloudinary     │
│  (Mongoose)  │                  │  (Media Storage)  │
└──────────────┘                  └──────────────────┘
       │
       ▼
┌──────────────┐
│    Redis     │
│ (Session &   │
│  Pub/Sub)    │
└──────────────┘
```

### Data Flow

```
User A sends message:
  User A (Vue) → Socket.io → Server → MongoDB → Socket.io → User B (Vue)
                                                    ↓
                                              Deliver/Read receipts ← User B

File Upload:
  User A → Axios POST /api/files → Multer → Cloudinary → Response URL
        → Socket.io emit new-message → Recipient
```

---

## 2. Folder Structure

### Root Structure
```
devOlly/
├── client/                    # Vue.js 3 Frontend
│   ├── public/
│   │   ├── favicon.ico
│   │   └── index.html
│   ├── src/
│   │   ├── assets/
│   │   │   ├── images/
│   │   │   ├── icons/
│   │   │   └── styles/
│   │   │       ├── main.css
│   │   │       └── tailwind.css
│   │   ├── components/
│   │   │   ├── chat/
│   │   │   │   ├── ChatBubble.vue
│   │   │   │   ├── ChatHeader.vue
│   │   │   │   ├── ChatInput.vue
│   │   │   │   ├── ChatWindow.vue
│   │   │   │   ├── Message.vue
│   │   │   │   ├── MessageActions.vue
│   │   │   │   ├── MessageReactions.vue
│   │   │   │   ├── FilePreview.vue
│   │   │   │   ├── ImagePreview.vue
│   │   │   │   ├── VideoPlayer.vue
│   │   │   │   ├── TypingIndicator.vue
│   │   │   │   └── EmojiPicker.vue
│   │   │   ├── common/
│   │   │   │   ├── AppHeader.vue
│   │   │   │   ├── AppSidebar.vue
│   │   │   │   ├── Avatar.vue
│   │   │   │   ├── Badge.vue
│   │   │   │   ├── Button.vue
│   │   │   │   ├── Card.vue
│   │   │   │   ├── Dropdown.vue
│   │   │   │   ├── Input.vue
│   │   │   │   ├── Modal.vue
│   │   │   │   ├── NotificationToast.vue
│   │   │   │   ├── Pagination.vue
│   │   │   │   ├── SearchInput.vue
│   │   │   │   ├── Spinner.vue
│   │   │   │   ├── Table.vue
│   │   │   │   ├── Tabs.vue
│   │   │   │   ├── Tooltip.vue
│   │   │   │   └── FileUpload.vue
│   │   │   └── admin/
│   │   │       ├── AdminStats.vue
│   │   │       ├── UserTable.vue
│   │   │       ├── ConversationList.vue
│   │   │       ├── BroadcastForm.vue
│   │   │       ├── FileManager.vue
│   │   │       └── NotificationPanel.vue
│   │   ├── composables/
│   │   │   ├── useAuth.js
│   │   │   ├── useChat.js
│   │   │   ├── useSocket.js
│   │   │   ├── useNotification.js
│   │   │   ├── useMediaQuery.js
│   │   │   └── useDebounce.js
│   │   ├── layouts/
│   │   │   ├── AuthLayout.vue
│   │   │   ├── DefaultLayout.vue
│   │   │   ├── AdminLayout.vue
│   │   │   └── ChatLayout.vue
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── admin.js
│   │   │   └── guest.js
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.vue
│   │   │   │   ├── Register.vue
│   │   │   │   └── ForgotPassword.vue
│   │   │   ├── chat/
│   │   │   │   ├── ChatView.vue
│   │   │   │   ├── ConversationList.vue
│   │   │   │   └── EmptyState.vue
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.vue
│   │   │   │   ├── UsersManagement.vue
│   │   │   │   ├── Conversations.vue
│   │   │   │   ├── Broadcast.vue
│   │   │   │   ├── Files.vue
│   │   │   │   └── Settings.vue
│   │   │   ├── profile/
│   │   │   │   ├── Profile.vue
│   │   │   │   └── Settings.vue
│   │   │   └── NotFound.vue
│   │   ├── plugins/
│   │   │   ├── axios.js
│   │   │   └── socket.js
│   │   ├── router/
│   │   │   └── index.js
│   │   ├── stores/
│   │   │   ├── auth.js
│   │   │   ├── chat.js
│   │   │   ├── user.js
│   │   │   ├── notification.js
│   │   │   ├── admin.js
│   │   │   └── ui.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── formatters.js
│   │   │   ├── validators.js
│   │   │   └── helpers.js
│   │   ├── App.vue
│   │   └── main.js
│   ├── .env
│   ├── .env.production
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── server/                    # Node.js Backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   ├── cloudinary.js
│   │   │   ├── redis.js
│   │   │   └── socket.js
│   │   ├── constants/
│   │   │   └── index.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── user.controller.js
│   │   │   ├── conversation.controller.js
│   │   │   ├── message.controller.js
│   │   │   ├── notification.controller.js
│   │   │   ├── file.controller.js
│   │   │   └── admin.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   ├── admin.middleware.js
│   │   │   ├── validate.middleware.js
│   │   │   ├── upload.middleware.js
│   │   │   ├── rateLimiter.middleware.js
│   │   │   └── errorHandler.middleware.js
│   │   ├── models/
│   │   │   ├── User.model.js
│   │   │   ├── Conversation.model.js
│   │   │   ├── Message.model.js
│   │   │   ├── Notification.model.js
│   │   │   ├── FileUpload.model.js
│   │   │   └── UserStatus.model.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── user.routes.js
│   │   │   ├── conversation.routes.js
│   │   │   ├── message.routes.js
│   │   │   ├── notification.routes.js
│   │   │   ├── file.routes.js
│   │   │   └── admin.routes.js
│   │   ├── services/
│   │   │   ├── auth.service.js
│   │   │   ├── user.service.js
│   │   │   ├── conversation.service.js
│   │   │   ├── message.service.js
│   │   │   ├── notification.service.js
│   │   │   ├── file.service.js
│   │   │   ├── socket.service.js
│   │   │   ├── cloudinary.service.js
│   │   │   └── admin.service.js
│   │   ├── socket/
│   │   │   ├── index.js
│   │   │   ├── chat.handler.js
│   │   │   ├── presence.handler.js
│   │   │   ├── typing.handler.js
│   │   │   └── notification.handler.js
│   │   ├── validators/
│   │   │   ├── auth.validator.js
│   │   │   ├── user.validator.js
│   │   │   ├── message.validator.js
│   │   │   └── conversation.validator.js
│   │   ├── utils/
│   │   │   ├── ApiError.js
│   │   │   ├── ApiResponse.js
│   │   │   ├── asyncHandler.js
│   │   │   ├── generateToken.js
│   │   │   ├── validateFile.js
│   │   │   └── logger.js
│   │   └── app.js
│   ├── .env
│   ├── .env.production
│   ├── server.js
│   └── package.json
│
├── .github/
│   └── workflows/
│       └── deploy.yml
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── nginx.conf
└── README.md
```

---

## 3. Database Schemas (MongoDB/Mongoose)

### User Model
```javascript
// server/src/models/User.model.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
    lowercase: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false,
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  profilePicture: {
    type: String,
    default: null,
  },
  profilePicturePublicId: {
    type: String,
    default: null,
  },
  bio: {
    type: String,
    maxlength: 500,
    default: '',
  },
  phone: {
    type: String,
    trim: true,
    default: null,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'suspended', 'deactivated'],
    default: 'pending',
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  lastSeen: {
    type: Date,
    default: Date.now,
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  refreshToken: {
    type: String,
    select: false,
  },
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  return obj;
};

userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);
```

### Conversation Model
```javascript
// server/src/models/Conversation.model.js
const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null,
  },
  lastMessageAt: {
    type: Date,
    default: Date.now,
  },
  type: {
    type: String,
    enum: ['direct', 'group'],
    default: 'direct',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

conversationSchema.index({ participants: 1 });
conversationSchema.index({ lastMessageAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
```

### Message Model
```javascript
// server/src/models/Message.model.js
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  content: {
    type: String,
    default: '',
    maxlength: 5000,
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'video', 'file', 'system'],
    default: 'text',
  },
  file: {
    url: String,
    publicId: String,
    originalName: String,
    mimeType: String,
    size: Number,
    thumbnail: String,
  },
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null,
  },
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    emoji: {
      type: String,
      maxlength: 10,
    },
  }],
  status: {
    type: String,
    enum: ['sending', 'sent', 'delivered', 'read', 'failed'],
    default: 'sent',
  },
  deliveredAt: Date,
  readAt: Date,
  isEdited: {
    type: Boolean,
    default: false,
  },
  editedAt: Date,
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: Date,
  deletedFor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
}, {
  timestamps: true,
});

messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });

module.exports = mongoose.model('Message', messageSchema);
```

### Notification Model
```javascript
// server/src/models/Notification.model.js
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: [
      'new_user_registered',
      'account_activated',
      'account_suspended',
      'new_message',
      'broadcast',
      'password_reset',
      'profile_update',
    ],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  readAt: Date,
}, {
  timestamps: true,
});

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
```

### FileUpload Model
```javascript
// server/src/models/FileUpload.model.js
const mongoose = require('mongoose');

const fileUploadSchema = new mongoose.Schema({
  originalName: {
    type: String,
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  size: {
    type: Number,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  publicId: {
    type: String,
    required: true,
  },
  thumbnail: String,
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  message: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null,
  },
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    default: null,
  },
  fileType: {
    type: String,
    enum: ['image', 'video', 'document', 'other'],
    required: true,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('FileUpload', fileUploadModel);
```

### UserStatus Model
```javascript
// server/src/models/UserStatus.model.js
const mongoose = require('mongoose');

const userStatusSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  lastSeen: {
    type: Date,
    default: Date.now,
  },
  socketId: {
    type: String,
    default: null,
  },
  activeConversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    default: null,
  },
  lastActivity: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('UserStatus', userStatusSchema);
```

---

## 4. REST API Endpoints

### Authentication Routes (`/api/v1/auth`)

| Method | Endpoint | Description | Auth | Admin |
|--------|----------|-------------|------|-------|
| POST | `/register` | Register new user | No | No |
| POST | `/login` | Login user | No | No |
| POST | `/logout` | Logout user | Yes | No |
| POST | `/refresh` | Refresh access token | No | No |
| POST | `/forgot-password` | Request password reset | No | No |
| POST | `/reset-password/:token` | Reset password | No | No |
| GET | `/me` | Get current user profile | Yes | No |
| PATCH | `/me` | Update current user profile | Yes | No |

### User Routes (`/api/v1/users`)

| Method | Endpoint | Description | Auth | Admin |
|--------|----------|-------------|------|-------|
| GET | `/` | List all users | Yes | Yes |
| GET | `/:id` | Get user by ID | Yes | Yes |
| GET | `/search` | Search users | Yes | No |
| PATCH | `/:id` | Update user | Yes | Yes |
| PATCH | `/:id/status` | Update user status | Yes | Yes |
| POST | `/:id/profile-picture` | Upload profile picture | Yes | No |
| DELETE | `/:id` | Delete user | Yes | Yes |
| GET | `/:id/conversations` | Get user's conversations | Yes | Yes |
| PATCH | `/:id/activate` | Activate user | Yes | Yes |
| PATCH | `/:id/deactivate` | Deactivate user | Yes | Yes |
| POST | `/:id/reset-password` | Admin reset password | Yes | Yes |

### Conversation Routes (`/api/v1/conversations`)

| Method | Endpoint | Description | Auth | Admin |
|--------|----------|-------------|------|-------|
| GET | `/` | Get user conversations | Yes | No |
| POST | `/` | Create conversation | Yes | No |
| GET | `/:id` | Get conversation details | Yes | No |
| DELETE | `/:id` | Delete conversation | Yes | Yes |
| GET | `/:id/messages` | Get conversation messages | Yes | No |
| PATCH | `/:id/read` | Mark as read | Yes | No |

### Message Routes (`/api/v1/messages`)

| Method | Endpoint | Description | Auth | Admin |
|--------|----------|-------------|------|-------|
| POST | `/` | Send message | Yes | No |
| PATCH | `/:id` | Edit message | Yes | No |
| DELETE | `/:id` | Delete message | Yes | No |
| POST | `/:id/reactions` | Add reaction | Yes | No |
| DELETE | `/:id/reactions` | Remove reaction | Yes | No |

### File Routes (`/api/v1/files`)

| Method | Endpoint | Description | Auth | Admin |
|--------|----------|-------------|------|-------|
| POST | `/upload` | Upload file | Yes | No |
| GET | `/` | List files | Yes | Yes |
| DELETE | `/:id` | Delete file | Yes | Yes |

### Notification Routes (`/api/v1/notifications`)

| Method | Endpoint | Description | Auth | Admin |
|--------|----------|-------------|------|-------|
| GET | `/` | Get user notifications | Yes | No |
| PATCH | `/:id/read` | Mark as read | Yes | No |
| PATCH | `/read-all` | Mark all as read | Yes | No |
| DELETE | `/:id` | Delete notification | Yes | No |

### Admin Routes (`/api/v1/admin`)

| Method | Endpoint | Description | Auth | Admin |
|--------|----------|-------------|------|-------|
| GET | `/stats` | Dashboard statistics | Yes | Yes |
| GET | `/users` | Manage users | Yes | Yes |
| GET | `/conversations` | All conversations | Yes | Yes |
| POST | `/broadcast` | Send broadcast message | Yes | Yes |
| GET | `/files` | All uploaded files | Yes | Yes |
| DELETE | `/files/:id` | Remove file | Yes | Yes |
| GET | `/logs` | Activity logs | Yes | Yes |

---

## 5. Socket.io Events

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `setup` | `{ userId }` | Authenticate socket connection |
| `join-conversation` | `{ conversationId }` | Join a conversation room |
| `leave-conversation` | `{ conversationId }` | Leave a conversation room |
| `send-message` | `{ conversationId, content, messageType, file?, replyTo? }` | Send new message |
| `edit-message` | `{ messageId, content }` | Edit sent message |
| `delete-message` | `{ messageId, forEveryone }` | Delete message |
| `message-read` | `{ conversationId, messageId }` | Mark message as read |
| `typing-start` | `{ conversationId }` | User started typing |
| `typing-stop` | `{ conversationId }` | User stopped typing |
| `add-reaction` | `{ messageId, emoji }` | Add reaction to message |
| `remove-reaction` | `{ messageId, emoji }` | Remove reaction |
| `user-online` | `{ }` | User came online |
| `user-offline` | `{ }` | User went offline |
| `broadcast` | `{ content }` | Admin broadcast (admin only) |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `connected` | `{ userId }` | Connection established |
| `new-message` | `{ message }` | New message received |
| `message-edited` | `{ messageId, content }` | Message was edited |
| `message-deleted` | `{ messageId, conversationId }` | Message was deleted |
| `message-read` | `{ messageId, userId, conversationId }` | Message read receipt |
| `message-delivered` | `{ messageId, userId, conversationId }` | Message delivered receipt |
| `typing` | `{ conversationId, userId, username }` | User is typing |
| `stop-typing` | `{ conversationId, userId }` | User stopped typing |
| `user-online` | `{ userId }` | User came online |
| `user-offline` | `{ userId, lastSeen }` | User went offline |
| `new-reaction` | `{ messageId, reactions }` | Reaction added |
| `reaction-removed` | `{ messageId, userId, emoji }` | Reaction removed |
| `new-notification` | `{ notification }` | New notification |
| `broadcast` | `{ message, sender }` | Admin broadcast received |
| `new-user-registered` | `{ user }` | Notify admin of new registration |
| `user-status-changed` | `{ userId, status }` | User activated/deactivated |
| `error` | `{ message }` | Error occurred |

---

## 6. Vue.js Page Structure & Route Design

```javascript
// client/src/router/index.js
import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    redirect: '/chat',
  },
  // Auth routes (AuthLayout)
  {
    path: '/auth',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/pages/auth/Login.vue'),
        meta: { guest: true },
      },
      {
        path: 'register',
        name: 'Register',
        component: () => import('@/pages/auth/Register.vue'),
        meta: { guest: true },
      },
      {
        path: 'forgot-password',
        name: 'ForgotPassword',
        component: () => import('@/pages/auth/ForgotPassword.vue'),
        meta: { guest: true },
      },
    ],
  },
  // Chat routes (ChatLayout)
  {
    path: '/chat',
    component: () => import('@/layouts/ChatLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Chat',
        component: () => import('@/pages/chat/ChatView.vue'),
        children: [
          {
            path: ':conversationId',
            name: 'Conversation',
            component: () => import('@/pages/chat/ConversationView.vue'),
          },
        ],
      },
    ],
  },
  // Profile routes
  {
    path: '/profile',
    component: () => import('@/layouts/DefaultLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Profile',
        component: () => import('@/pages/profile/Profile.vue'),
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/pages/profile/Settings.vue'),
      },
    ],
  },
  // Admin routes (AdminLayout)
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard',
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/pages/admin/AdminDashboard.vue'),
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('@/pages/admin/UsersManagement.vue'),
      },
      {
        path: 'conversations',
        name: 'AdminConversations',
        component: () => import('@/pages/admin/Conversations.vue'),
      },
      {
        path: 'broadcast',
        name: 'AdminBroadcast',
        component: () => import('@/pages/admin/Broadcast.vue'),
      },
      {
        path: 'files',
        name: 'AdminFiles',
        component: () => import('@/pages/admin/Files.vue'),
      },
      {
        path: 'settings',
        name: 'AdminSettings',
        component: () => import('@/pages/admin/Settings.vue'),
      },
    ],
  },
  // 404
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/pages/NotFound.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation Guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login' });
  } else if (to.meta.guest && authStore.isAuthenticated) {
    next({ name: 'Chat' });
  } else if (to.meta.requiresAdmin && authStore.user?.role !== 'admin') {
    next({ name: 'Chat' });
  } else {
    next();
  }
});

export default router;
```

---

## 7. Backend Architecture

### Server Entry Point
```javascript
// server/server.js
require('dotenv').config();
const { createServer } = require('http');
const app = require('./src/app');
const { connectDB } = require('./src/config/db');
const { initSocket } = require('./src/socket');
const { connectRedis } = require('./src/config/redis');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await connectRedis();

  const httpServer = createServer(app);
  const io = initSocket(httpServer);

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
```

### Express App Setup
```javascript
// server/src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const { errorHandler } = require('./middleware/errorHandler.middleware');
const routes = require('./routes');

const app = express();

// Security
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
});
app.use('/api', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Data sanitization
app.use(mongoSanitize());
app.use(xss());

// Logging
app.use(morgan('dev'));

// Routes
app.use('/api/v1/auth', require('./routes/auth.routes'));
app.use('/api/v1/users', require('./routes/user.routes'));
app.use('/api/v1/conversations', require('./routes/conversation.routes'));
app.use('/api/v1/messages', require('./routes/message.routes'));
app.use('/api/v1/notifications', require('./routes/notification.routes'));
app.use('/api/v1/files', require('./routes/file.routes'));
app.use('/api/v1/admin', require('./routes/admin.routes'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

module.exports = app;
```

### Socket.io Initialization
```javascript
// server/src/socket/index.js
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { setupChatHandlers } = require('./chat.handler');
const { setupPresenceHandlers } = require('./presence.handler');
const { setupTypingHandlers } = require('./typing.handler');
const { setupNotificationHandlers } = require('./notification.handler');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Auth middleware for socket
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
    console.log(`User connected: ${socket.userId}`);

    await UserStatus.findOneAndUpdate(
      { user: socket.userId },
      { isOnline: true, socketId: socket.id, lastActivity: new Date() },
      { upsert: true }
    );

    // Broadcast online status
    socket.broadcast.emit('user-online', { userId: socket.userId });

    // Setup handlers
    setupChatHandlers(io, socket);
    setupPresenceHandlers(io, socket);
    setupTypingHandlers(io, socket);
    setupNotificationHandlers(io, socket);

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

      console.log(`User disconnected: ${socket.userId}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };
```

### Auth Middleware
```javascript
// server/src/middleware/auth.middleware.js
const jwt = require('jsonwebtoken');
const { ApiError } = require('../utils/ApiError');
const User = require('../models/User.model');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findById(decoded.userId);
    if (!user || user.status !== 'active') {
      throw new ApiError(401, 'User not found or inactive');
    }

    req.user = user;
    req.userId = user._id;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return next(new ApiError(401, 'Invalid token'));
    }
    if (err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Token expired'));
    }
    next(err);
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Insufficient permissions'));
    }
    next();
  };
};

module.exports = { authenticate, authorize };
```

### Utility: Token Generation
```javascript
// server/src/utils/generateToken.js
const jwt = require('jsonwebtoken');

const generateAccessToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
};

const generateRefreshToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
};
```

---

## 8. Authentication Flow

### Registration Flow
```
User → POST /api/v1/auth/register
  ├─ Validate input (email, password, name, username)
  ├─ Check existing user
  ├─ Hash password (bcrypt, 12 rounds)
  ├─ Create User (status: 'pending')
  ├─ Generate verification token
  ├─ Send verification email (optional)
  ├─ Create notification for admin
  │   └─ Socket.io emit 'new-user-registered' to admin
  └─ Return { message: 'Registration successful. Await admin approval.' }

Admin receives notification:
  ├─ Admin Panel → Notification Panel
  └─ Admin can activate user

User receives email/wait for activation.
```

### Login Flow
```
User → POST /api/v1/auth/login
  ├─ Validate credentials
  ├─ Find user by email/username
  ├─ Check if user status is 'active'
  ├─ Compare password
  ├─ Generate access token (15 min)
  ├─ Generate refresh token (7 days)
  ├─ Save refresh token in DB (hashed)
  ├─ Update isOnline = true, lastSeen = now
  ├─ Return {
  │     accessToken,
  │     refreshToken,
  │     user: { id, username, email, role, ... }
  │   }
  └─ Socket.io: emit 'user-online'

Client:
  ├─ Store tokens in localStorage/httpOnly cookie
  ├─ Set axios default Authorization header
  ├─ Connect Socket.io with token
  └─ Redirect to /chat
```

### Token Refresh Flow
```
Client → POST /api/v1/auth/refresh
  ├─ Receive refreshToken from body/cookie
  ├─ Verify refresh token
  ├─ Find user by ID from token
  ├─ Compare stored hashed refresh token
  ├─ Generate new access token
  ├─ Generate new refresh token (rotation)
  ├─ Update stored refresh token
  └─ Return { accessToken, refreshToken }

Axios interceptor:
  ├─ On 401 → attempt token refresh
  ├─ If refresh succeeds → retry original request
  └─ If refresh fails → redirect to login
```

### Logout Flow
```
User → POST /api/v1/auth/logout
  ├─ Invalidate refresh token
  ├─ Update isOnline = false, lastSeen = now
  ├─ Socket.io: emit 'user-offline'
  ├─ Disconnect socket
  └─ Return { message: 'Logged out successfully' }

Client:
  ├─ Clear tokens from storage
  ├─ Clear axios headers
  ├─ Disconnect socket
  └─ Redirect to /auth/login
```

---

## 9. Admin Workflow

### Admin Registration (First User)
```
Server startup:
  ├─ Check if any admin exists
  └─ If not → seed script creates default admin
    └─ Email: admin@devolly.com, Password: set via env

Or first registered user is automatically assigned admin.
```

### Admin Dashboard Flow
```
Admin Login → /admin/dashboard
  ├─ Fetch stats: GET /api/v1/admin/stats
  │   ├─ totalUsers
  │   ├─ activeUsers
  │   ├─ onlineUsers
  │   ├─ totalMessages
  │   ├─ totalConversations
  │   ├─ totalFiles
  │   ├─ recentRegistrations (last 7 days)
  │   └─ storageUsed
  ├─ Socket.io listening for:
  │   ├─ 'new-user-registered' → notification toast
  │   └─ 'user-status-changed'
  └─ Real-time stats updates via socket
```

### User Management Flow
```
Admin → /admin/users
  ├─ GET /api/v1/admin/users?page=1&limit=20&status=pending&search=
  ├─ Table with:
  │   ├─ Username, Email, Name, Role, Status, Created, Actions
  │   └─ Actions: Activate, Deactivate, Reset Password, Delete
  ├─ Activate: PATCH /api/v1/users/:id/activate
  │   ├─ Update user status → 'active'
  │   ├─ Send notification to user (account activated)
  │   ├─ Socket.io emit 'user-status-changed'
  │   └─ Refresh table
  ├─ Deactivate: PATCH /api/v1/users/:id/deactivate
  │   ├─ Update user status → 'suspended'
  │   ├─ Force disconnect user socket
  │   ├─ Send notification
  │   └─ Refresh table
  ├─ Reset Password: POST /api/v1/users/:id/reset-password
  │   ├─ Admin sets new password
  │   ├─ Hash and update
  │   └─ Notify user
  └─ Delete: DELETE /api/v1/users/:id
      ├─ Remove user and all related data
      └─ Confirm dialog before deletion
```

### Broadcast Flow
```
Admin → /admin/broadcast
  ├─ Form: { title, message, target: 'all' | 'active' | 'specific' }
  ├─ POST /api/v1/admin/broadcast
  ├─ Create notification for all target users
  ├─ Socket.io emit 'broadcast' to all connected users
  └─ Show success with recipient count
```

---

## 10. User Workflow

### Registration & Activation Flow
```
User visits /auth/register
  ├─ Fill form: username, email, password, firstName, lastName
  ├─ Submit → POST /api/v1/auth/register
  ├─ Success → "Account created. Awaiting admin approval."
  └─ Status: Pending

Admin activates account:
  ├─ User receives notification
  ├─ Email notification (optional)
  └─ User can now login

User logs in → Redirect to /chat
```

### Chat Flow
```
User opens /chat
  ├─ GET /api/v1/conversations → Chat list sidebar
  ├─ Each item shows:
  │   ├─ Avatar, Name, Last message, Time, Unread count
  │   └─ Online status indicator (green dot)
  │
  ├─ Click user → GET /api/v1/conversations/:id/messages
  │   ├─ Load message history (paginated)
  │   └─ Socket.io join conversation room
  │
  ├─ Type message → Socket.io emit 'typing-start'
  │   └─ Recipient sees typing indicator
  ├─ Stop typing → Socket.io emit 'typing-stop'
  │   └─ Recipient hides indicator
  │
  ├─ Send message → Socket.io emit 'send-message'
  │   ├─ Message appears in chat (optimistic update)
  │   ├─ Server saves to DB
  │   ├─ Server forwards to recipient via socket
  │   ├─ Recipient receives → Socket.io emit 'new-message'
  │   ├─ Recipient auto-sends 'message-delivered' (emit)
  │   └─ When recipient opens/view → Socket.io emit 'message-read'
  │
  ├─ Upload file:
  │   ├─ Click attach → File dialog
  │   ├─ POST /api/v1/files/upload (multipart)
  │   ├─ Upload to Cloudinary
  │   ├─ Return { url, publicId, mimeType, ... }
  │   └─ Emit send-message with file data
  │
  └─ Message actions:
      ├─ Edit: PATCH /api/v1/messages/:id → { content }
      ├─ Delete: DELETE /api/v1/messages/:id → { forEveryone: bool }
      └─ React: POST /api/v1/messages/:id/reactions → { emoji }
```

### Search Users Flow
```
User focuses search input in sidebar:
  ├─ Debounced input (300ms)
  ├─ GET /api/v1/users/search?q=username
  ├─ Results: { users: [{ id, username, avatar, status }] }
  ├─ Click result:
  │   ├─ Check existing conversation
  │   ├─ If exists → open conversation
  │   └─ If not → POST /api/v1/conversations → create → open
  └─ Show results in dropdown
```

### Profile/Settings Flow
```
User → /profile or /profile/settings
  ├─ View profile:
  │   ├─ Avatar, Name, Email, Phone, Bio
  │   └─ Upload new avatar (POST /api/v1/users/:id/profile-picture)
  │       ├─ Upload to Cloudinary
  │       └─ Update user profilePicture
  │
  └─ Settings:
      ├─ Update profile: PATCH /api/v1/auth/me
      ├─ Change password: POST /api/v1/auth/change-password
      └─ Notification preferences
```

---

## 11. Development Roadmap

### Phase 1: Foundation (Week 1-2)
```
Sprint 1.1 — Project Setup (Days 1-2)
  ├─ Initialize Vue 3 + Vite project
  ├─ Initialize Express.js project
  ├─ Configure folder structure
  ├─ Set up MongoDB connection
  ├─ Set up Tailwind CSS
  ├─ Configure ESLint + Prettier
  └─ Configure environment variables

Sprint 1.2 — Authentication (Days 3-5)
  ├─ User model + validation
  ├─ Register endpoint + admin auto-notification
  ├─ Login endpoint + JWT generation
  ├─ Refresh token logic
  ├─ Auth middleware (authenticate + authorize)
  ├─ Vue Router + auth guards
  ├─ Login/Register pages
  └─ Pinia auth store

Sprint 1.3 — Basic UI Shell (Days 6-7)
  ├─ Layout components (Auth, Default, Chat, Admin)
  ├─ Common components (Button, Input, Modal, Avatar, etc.)
  ├─ Sidebar + Chat layout
  └─ Basic routing setup
```

### Phase 2: Core Chat (Week 3-4)
```
Sprint 2.1 — User Management (Days 8-10)
  ├─ User CRUD endpoints
  ├─ User search endpoint
  ├─ Admin: activate/deactivate users
  ├─ Admin: user management page
  ├─ Profile picture upload
  └─ Profile page

Sprint 2.2 — Conversations (Days 11-13)
  ├─ Conversation model + CRUD
  ├─ Create conversation endpoint
  ├─ Conversation list (sidebar)
  ├─ Chat header component
  └─ Empty state component

Sprint 2.3 — Messaging (Days 14-17)
  ├─ Message model
  ├─ Send message endpoint
  ├─ Get messages (paginated)
  ├─ Socket.io setup + auth middleware
  ├─ Real-time message sending
  ├─ Chat window component
  ├─ Chat bubble component
  ├─ Chat input component
  ├─ Message status indicators
  └─ Optimistic UI updates
```

### Phase 3: Advanced Features (Week 5-6)
```
Sprint 3.1 — File Sharing (Days 18-20)
  ├─ Cloudinary configuration
  ├─ Multer upload middleware
  ├─ File validation (type, size)
  ├─ File upload endpoint
  ├─ Image preview component
  ├─ Video player component
  ├─ File attachment component
  └─ Admin file manager

Sprint 3.2 — Presence & Indicators (Days 21-23)
  ├─ UserStatus model
  ├─ Online/offline socket handlers
  ├─ Typing indicator socket handlers
  ├─ Online status UI
  ├─ Typing indicator UI
  ├─ Last seen display
  ├─ Read/delivered receipts
  └─ Message status icons

Sprint 3.3 — Message Features (Days 24-26)
  ├─ Edit message
  ├─ Delete message (for me / for everyone)
  ├─ Message reactions
  ├─ Emoji picker integration
  ├─ Reply to message
  └─ Message search
```

### Phase 4: Admin Panel (Week 7)
```
Sprint 4.1 — Admin Dashboard (Days 27-29)
  ├─ Stats endpoint
  ├─ Dashboard UI with charts
  ├─ Real-time stats via socket
  ├─ Recent registrations panel
  ├─ Notifications panel
  └─ Admin layout

Sprint 4.2 — Admin Features (Days 30-33)
  ├─ Broadcast system
  ├─ Activity logs
  ├─ File management
  ├─ User management (complete)
  ├─ Conversation monitoring
  └─ System settings
```

### Phase 5: Polish (Week 8)
```
Sprint 5.1 — Security & Testing (Days 34-36)
  ├─ Rate limiting
  ├─ Input validation (express-validator / joi)
  ├─ XSS protection
  ├─ CORS configuration
  ├─ Unit tests (Jest)
  ├─ API tests (Supertest)
  └─ E2E tests (Cypress)

Sprint 5.2 — Production Readiness (Days 37-40)
  ├─ Docker setup
  ├─ Nginx configuration
  ├─ CI/CD pipeline
  ├─ Error boundary components
  ├─ Loading states
  ├─ Skeleton screens
  ├─ Responsive design
  ├─ Accessibility audit
  ├─ Performance optimization
  └─ Documentation
```

---

## 12. Production Deployment Guide

### Docker Setup
```yaml
# docker-compose.yml
version: '3.8'

services:
  mongodb:
    image: mongo:7
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASS}
    volumes:
      - mongodb_data:/data/db
    networks:
      - devolly-network

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    networks:
      - devolly-network

  server:
    build:
      context: ./server
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      NODE_ENV: production
      PORT: ${SERVER_PORT}
      MONGODB_URI: mongodb://${MONGO_USER}:${MONGO_PASS}@mongodb:27017/devolly?authSource=admin
      REDIS_URL: redis://redis:6379
      JWT_ACCESS_SECRET: ${JWT_ACCESS_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      CLOUDINARY_CLOUD_NAME: ${CLOUDINARY_CLOUD_NAME}
      CLOUDINARY_API_KEY: ${CLOUDINARY_API_KEY}
      CLOUDINARY_API_SECRET: ${CLOUDINARY_API_SECRET}
      CLIENT_URL: ${CLIENT_URL}
    depends_on:
      - mongodb
      - redis
    networks:
      - devolly-network

  client:
    build:
      context: ./client
      dockerfile: Dockerfile
      args:
        VITE_API_URL: ${VITE_API_URL}
        VITE_SOCKET_URL: ${VITE_SOCKET_URL}
    restart: unless-stopped
    depends_on:
      - server
    networks:
      - devolly-network

  nginx:
    image: nginx:alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - client
      - server
    networks:
      - devolly-network

volumes:
  mongodb_data:

networks:
  devolly-network:
    driver: bridge
```

### Nginx Configuration
```nginx
# nginx.conf
upstream client_upstream {
    server client:5173;
}

upstream server_upstream {
    server server:5000;
}

server {
    listen 80;
    server_name devolly.com www.devolly.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name devolly.com www.devolly.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;

    # Client static files
    location / {
        proxy_pass http://client_upstream;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://server_upstream;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket
    location /socket.io {
        proxy_pass http://server_upstream;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 86400;
    }
}
```

### Deployment Steps
```bash
# 1. Server Preparation
ssh root@your-server
apt update && apt upgrade -y
apt install docker.io docker-compose nginx certbot -y

# 2. Clone Repository
git clone https://github.com/yourusername/devolly.git
cd devolly

# 3. Environment Variables
cp .env.example .env
# Edit .env with production values

# 4. SSL Certificate
certbot certonly --standalone -d devolly.com -d www.devolly.com

# 5. Build & Run
docker-compose up -d --build

# 6. Database Initialization
docker-compose exec server npm run seed

# 7. Monitoring
docker-compose logs -f
docker-compose ps

# 8. Backup (Cron job)
# Daily MongoDB dump
0 2 * * * docker exec devolly_mongodb_1 mongodump --out /backups/$(date +\%Y-\%m-\%d)
```

### Environment Variables
```bash
# .env
NODE_ENV=production
PORT=5000
CLIENT_URL=https://devolly.com

# MongoDB
MONGO_USER=devolly_admin
MONGO_PASS=<secure_password>
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/devolly

# Redis (optional, for scaling)
REDIS_URL=redis://:password@localhost:6379

# JWT
JWT_ACCESS_SECRET=<random_64_char_string>
JWT_REFRESH_SECRET=<random_64_char_string>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# Admin seeding
ADMIN_EMAIL=admin@devolly.com
ADMIN_PASSWORD=<initial_password>
```

---

## 13. Dependencies

### Frontend (client/package.json)
```json
{
  "name": "devolly-client",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext .vue,.js --fix",
    "format": "prettier --write src/**/*.{vue,js,css}"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.3.0",
    "pinia": "^2.1.0",
    "axios": "^1.7.0",
    "socket.io-client": "^4.7.0",
    "@vueuse/core": "^10.9.0",
    "emoji-mart-vue-fast": "^15.0.0",
    "vue-click-outside": "^1.1.0",
    "dayjs": "^1.11.0",
    "vue-toastification": "^2.0.0",
    "vue-advanced-cropper": "^2.8.0",
    "file-saver": "^2.0.5"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.2.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.57.0",
    "eslint-plugin-vue": "^9.24.0",
    "prettier": "^3.2.0",
    "prettier-plugin-tailwindcss": "^0.5.0",
    "@tailwindcss/forms": "^0.5.7",
    "@tailwindcss/typography": "^0.5.10",
    "cypress": "^13.6.0"
  }
}
```

### Backend (server/package.json)
```json
{
  "name": "devolly-server",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node src/seed.js",
    "lint": "eslint src/**/*.js --fix",
    "test": "jest --coverage",
    "test:watch": "jest --watch"
  },
  "dependencies": {
    "express": "^4.19.0",
    "mongoose": "^8.3.0",
    "socket.io": "^4.7.0",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3",
    "multer": "^1.4.5-lts.1",
    "multer-storage-cloudinary": "^4.0.0",
    "cloudinary": "^2.0.0",
    "express-rate-limit": "^7.2.0",
    "express-mongo-sanitize": "^2.2.0",
    "xss-clean": "^0.1.4",
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "morgan": "^1.10.0",
    "dotenv": "^16.4.0",
    "express-validator": "^7.0.0",
    "redis": "^4.6.0",
    "socket.io-redis": "^6.1.0",
    "cookie-parser": "^1.4.6",
    "uuid": "^9.0.0",
    "winston": "^3.12.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.0",
    "jest": "^29.7.0",
    "supertest": "^6.3.0",
    "eslint": "^8.57.0",
    "prettier": "^3.2.0"
  }
}
```

---

## 14. Sample Code Snippets

### Pinia Auth Store
```javascript
// client/src/stores/auth.js
import { defineStore } from 'pinia';
import axios from '@/plugins/axios';
import router from '@/router';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    accessToken: localStorage.getItem('accessToken') || null,
    refreshToken: localStorage.getItem('refreshToken') || null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.accessToken,
    isAdmin: (state) => state.user?.role === 'admin',
    userDisplayName: (state) => {
      if (!state.user) return '';
      return `${state.user.firstName} ${state.user.lastName}`;
    },
  },

  actions: {
    async login(credentials) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await axios.post('/auth/login', credentials);
        this.setTokens(data.accessToken, data.refreshToken);
        this.user = data.user;
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
        router.push(this.isAdmin ? '/admin/dashboard' : '/chat');
      } catch (err) {
        this.error = err.response?.data?.message || 'Login failed';
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async register(userData) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await axios.post('/auth/register', userData);
        return data;
      } catch (err) {
        this.error = err.response?.data?.message || 'Registration failed';
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async fetchUser() {
      try {
        const { data } = await axios.get('/auth/me');
        this.user = data.user;
      } catch {
        this.logout();
      }
    },

    async refreshAccessToken() {
      try {
        const { data } = await axios.post('/auth/refresh', {
          refreshToken: this.refreshToken,
        });
        this.setTokens(data.accessToken, data.refreshToken);
        return data.accessToken;
      } catch {
        this.logout();
        return null;
      }
    },

    setTokens(accessToken, refreshToken) {
      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
    },

    logout() {
      this.user = null;
      this.accessToken = null;
      this.refreshToken = null;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      delete axios.defaults.headers.common['Authorization'];
      router.push('/auth/login');
    },
  },
});
```

### Axios Interceptor Setup
```javascript
// client/src/plugins/axios.js
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true,
});

instance.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();
    if (authStore.accessToken) {
      config.headers.Authorization = `Bearer ${authStore.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const authStore = useAuthStore();

      try {
        const newToken = await authStore.refreshAccessToken();
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return instance(originalRequest);
        }
      } catch {
        authStore.logout();
      }
    }

    return Promise.reject(error);
  }
);

export default instance;
```

### Socket.io Plugin
```javascript
// client/src/plugins/socket.js
import { io } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth';
import { useChatStore } from '@/stores/chat';
import { useNotificationStore } from '@/stores/notification';

let socket = null;

export const connectSocket = () => {
  const authStore = useAuthStore();
  if (!authStore.accessToken || socket?.connected) return;

  socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
    auth: { token: authStore.accessToken },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 10,
  });

  socket.on('connect', () => {
    console.log('Socket connected');
    socket.emit('user-online');
  });

  socket.on('new-message', (data) => {
    const chatStore = useChatStore();
    chatStore.addMessage(data);
  });

  socket.on('typing', (data) => {
    const chatStore = useChatStore();
    chatStore.setTyping(data);
  });

  socket.on('stop-typing', (data) => {
    const chatStore = useChatStore();
    chatStore.clearTyping(data);
  });

  socket.on('new-notification', (data) => {
    const notificationStore = useNotificationStore();
    notificationStore.addNotification(data);
  });

  socket.on('user-online', (data) => {
    const chatStore = useChatStore();
    chatStore.setUserOnline(data.userId);
  });

  socket.on('user-offline', (data) => {
    const chatStore = useChatStore();
    chatStore.setUserOffline(data.userId, data.lastSeen);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
```

### Socket.io Chat Handler (Backend)
```javascript
// server/src/socket/chat.handler.js
const Message = require('../models/Message.model');
const Conversation = require('../models/Conversation.model');
const { getIO } = require('./index');

const setupChatHandlers = (io, socket) => {
  // Join conversation room
  socket.on('join-conversation', async ({ conversationId }) => {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.includes(socket.userId)) {
      return socket.emit('error', { message: 'Access denied' });
    }
    socket.join(conversationId);
  });

  // Leave conversation room
  socket.on('leave-conversation', ({ conversationId }) => {
    socket.leave(conversationId);
  });

  // Send message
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
        content,
        messageType: messageType || 'text',
        file: file || undefined,
        replyTo: replyTo || undefined,
      });

      const populatedMessage = await Message.findById(message._id)
        .populate('sender', 'username firstName lastName profilePicture')
        .populate('replyTo');

      // Update conversation last message
      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: message._id,
        lastMessageAt: new Date(),
      });

      // Emit to all participants in room
      io.to(conversationId).emit('new-message', populatedMessage);

      // Send delivered receipt to sender
      socket.emit('message-delivered', {
        messageId: message._id,
        conversationId,
        status: 'delivered',
      });
    } catch (err) {
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Edit message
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

  // Delete message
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

  // Message read
  socket.on('message-read', async ({ conversationId, messageId }) => {
    try {
      const message = await Message.findByIdAndUpdate(
        messageId,
        {
          status: 'read',
          readAt: new Date(),
        },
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

  // Add reaction
  socket.on('add-reaction', async ({ messageId, emoji }) => {
    try {
      const message = await Message.findById(messageId);
      if (!message) return socket.emit('error', { message: 'Message not found' });

      // Remove existing reaction from this user
      message.reactions = message.reactions.filter(
        (r) => r.user.toString() !== socket.userId
      );

      // Add new reaction
      message.reactions.push({ user: socket.userId, emoji });
      await message.save();

      const populatedMessage = await Message.findById(messageId)
        .populate('reactions.user', 'username firstName lastName profilePicture');

      io.to(message.conversation.toString()).emit('new-reaction', {
        messageId,
        reactions: populatedMessage.reactions,
      });
    } catch (err) {
      socket.emit('error', { message: 'Failed to add reaction' });
    }
  });
};

module.exports = { setupChatHandlers };
```

### Chat Window Component (Vue)
```vue
<!-- client/src/components/chat/ChatWindow.vue -->
<template>
  <div class="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
    <!-- Chat Header -->
    <ChatHeader
      :user="recipient"
      :isOnline="isOnline"
      :lastSeen="lastSeen"
      :isTyping="isTyping"
    />

    <!-- Messages Area -->
    <div
      ref="messagesContainer"
      class="flex-1 overflow-y-auto px-4 py-2 space-y-2"
      @scroll="handleScroll"
    >
      <div v-if="loading" class="flex justify-center py-4">
        <Spinner />
      </div>

      <template v-for="message in messages" :key="message._id">
        <ChatBubble
          :message="message"
          :isOwn="message.sender._id === currentUserId"
          :showSender="false"
          @react="handleReaction"
          @edit="handleEdit"
          @delete="handleDelete"
          @reply="handleReply"
        />
      </template>

      <div ref="bottomRef" />
    </div>

    <!-- Typing Indicator -->
    <TypingIndicator v-if="isTyping" :username="recipient?.firstName" />

    <!-- Chat Input -->
    <ChatInput
      v-model="messageText"
      :disabled="sending"
      @send="sendMessage"
      @typing="handleTyping"
      @attach="handleFileAttach"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useChatStore } from '@/stores/chat';
import { useAuthStore } from '@/stores/auth';
import { getSocket } from '@/plugins/socket';
import axios from '@/plugins/axios';
import ChatHeader from './ChatHeader.vue';
import ChatBubble from './ChatBubble.vue';
import ChatInput from './ChatInput.vue';
import TypingIndicator from './TypingIndicator.vue';
import Spinner from '@/components/common/Spinner.vue';

const route = useRoute();
const chatStore = useChatStore();
const authStore = useAuthStore();

const messagesContainer = ref(null);
const bottomRef = ref(null);
const messageText = ref('');
const loading = ref(false);
const sending = ref(false);
const typingTimeout = ref(null);

const currentUserId = computed(() => authStore.user?._id);
const conversationId = computed(() => route.params.conversationId);
const conversation = computed(() => chatStore.getConversation(conversationId.value));
const messages = computed(() => chatStore.getMessages(conversationId.value));
const recipient = computed(() => conversation.value?.participants?.find(
  (p) => p._id !== currentUserId.value
));
const isOnline = computed(() => chatStore.onlineUsers.has(recipient.value?._id));
const lastSeen = computed(() => chatStore.getLastSeen(recipient.value?._id));
const isTyping = computed(() => chatStore.typingUsers.has(
  `${conversationId.value}-${recipient.value?._id}`
));

// Load messages
const loadMessages = async () => {
  if (!conversationId.value) return;
  loading.value = true;
  try {
    await chatStore.fetchMessages(conversationId.value);
    await scrollToBottom();
  } finally {
    loading.value = false;
  }
};

// Scroll
const scrollToBottom = async () => {
  await nextTick();
  bottomRef.value?.scrollIntoView({ behavior: 'smooth' });
};

const handleScroll = () => {
  const el = messagesContainer.value;
  if (el && el.scrollTop === 0 && !loading.value) {
    chatStore.loadMoreMessages(conversationId.value);
  }
};

// Send message
const sendMessage = async () => {
  if (!messageText.value.trim() || sending.value) return;
  sending.value = true;

  const socket = getSocket();
  socket.emit('send-message', {
    conversationId: conversationId.value,
    content: messageText.value.trim(),
    messageType: 'text',
  });

  messageText.value = '';
  sending.value = false;
  await scrollToBottom();
};

// Typing
const handleTyping = () => {
  const socket = getSocket();
  socket.emit('typing-start', { conversationId: conversationId.value });

  clearTimeout(typingTimeout.value);
  typingTimeout.value = setTimeout(() => {
    socket.emit('typing-stop', { conversationId: conversationId.value });
  }, 2000);
};

// File attach
const handleFileAttach = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await axios.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  const socket = getSocket();
  socket.emit('send-message', {
    conversationId: conversationId.value,
    content: file.name,
    messageType: data.fileType,
    file: data,
  });
};

// Message actions
const handleReaction = async ({ messageId, emoji }) => {
  const socket = getSocket();
  socket.emit('add-reaction', { messageId, emoji });
};

const handleEdit = async ({ messageId, content }) => {
  const socket = getSocket();
  socket.emit('edit-message', { messageId, content });
};

const handleDelete = async ({ messageId, forEveryone }) => {
  const socket = getSocket();
  socket.emit('delete-message', { messageId, forEveryone });
};

const handleReply = (message) => {
  // Set reply in ChatInput state
};

// Lifecycle
watch(conversationId, (newId) => {
  if (newId) {
    const socket = getSocket();
    socket.emit('join-conversation', { conversationId: newId });
    loadMessages();
  }
});

onMounted(() => {
  if (conversationId.value) {
    const socket = getSocket();
    socket.emit('join-conversation', { conversationId: conversationId.value });
    loadMessages();
  }
});

onUnmounted(() => {
  if (conversationId.value) {
    const socket = getSocket();
    socket.emit('leave-conversation', { conversationId: conversationId.value });
    clearTimeout(typingTimeout.value);
  }
});
</script>
```

---

## Summary

| Area | Stack |
|------|-------|
| Frontend | Vue.js 3, Pinia, Vue Router, Tailwind CSS |
| Backend | Node.js, Express.js, Socket.io |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT (Access + Refresh tokens), Bcrypt |
| Storage | Cloudinary (images, videos, files) |
| Real-time | Socket.io (WebSocket + long-polling fallback) |
| Caching/Scalability | Redis (optional) |
| Deployment | Docker, Nginx, CI/CD |

### Key Design Decisions

1. **JWT over Sessions** — Stateless, scalable, works well with SPA
2. **Socket.io** — Handles real-time messaging, presence, typing indicators, and notifications with automatic reconnection and fallback
3. **MongoDB** — Flexible schema for messages with embedded reactions, works well for chat workloads
4. **Cloudinary** — Handles image/video optimization, transformations, and CDN delivery
5. **Pinia** — Vue 3's official state management, simpler than Vuex with full TypeScript support
6. **Optimistic UI** — Messages appear instantly in chat before server confirmation, with rollback on failure
7. **Admin Approval Flow** — New users are `pending` until admin activates them, with real-time notification to admin
8. **Token Rotation** — Refresh tokens are rotated on each use to prevent replay attacks
