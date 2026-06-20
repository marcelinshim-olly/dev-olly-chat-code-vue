const { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } = require('../constants');

const validateFile = (file) => {
  const errors = [];

  if (!file) {
    errors.push('No file provided');
    return errors;
  }

  if (!ALLOWED_FILE_TYPES.includes(file.mimetype)) {
    errors.push(`File type ${file.mimetype} is not allowed`);
  }

  if (file.size > MAX_FILE_SIZE) {
    errors.push(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
  }

  return errors;
};

const getFileType = (mimeType) => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType === 'application/pdf' ||
      mimeType.includes('document') ||
      mimeType.includes('text')) return 'document';
  return 'other';
};

module.exports = { validateFile, getFileType };
