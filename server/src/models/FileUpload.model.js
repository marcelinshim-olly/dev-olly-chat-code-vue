const mongoose = require('mongoose');

const fileUploadSchema = new mongoose.Schema({
  originalName: {
    type: String,
    required: [true, 'Original name is required'],
  },
  fileName: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: [true, 'MIME type is required'],
  },
  size: {
    type: Number,
    required: [true, 'File size is required'],
  },
  url: {
    type: String,
    required: [true, 'URL is required'],
  },
  publicId: {
    type: String,
    required: [true, 'Public ID is required'],
  },
  thumbnail: String,
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Uploader is required'],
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
    required: [true, 'File type is required'],
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('FileUpload', fileUploadSchema);
