const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary } = require('../config/cloudinary');
const { ApiError } = require('../utils/ApiError');
const { validateFile } = require('../utils/validateFile');

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'devolly',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'webm', 'pdf', 'doc', 'docx'],
    resource_type: 'auto',
    transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const errors = validateFile(file);
    if (errors.length > 0) {
      cb(new ApiError(400, errors[0]));
    } else {
      cb(null, true);
    }
  },
});

const uploadProfilePicture = multer({
  storage: new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'devolly/profiles',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new ApiError(400, 'Only image files allowed'));
    } else {
      cb(null, true);
    }
  },
});

module.exports = { upload, uploadProfilePicture };
