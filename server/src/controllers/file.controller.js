const FileUpload = require('../models/FileUpload.model');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');
const { getFileType } = require('../utils/validateFile');
const { cloudinary } = require('../config/cloudinary');

const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No file uploaded');
  }

  const fileType = getFileType(req.file.mimetype);

  const fileRecord = await FileUpload.create({
    originalName: req.file.originalname,
    fileName: req.file.filename || req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    url: req.file.path,
    publicId: req.file.filename,
    thumbnail: req.file.thumbnail || null,
    uploadedBy: req.userId,
    fileType,
  });

  ApiResponse.success(res, {
    _id: fileRecord._id,
    url: fileRecord.url,
    thumbnail: fileRecord.thumbnail,
    originalName: fileRecord.originalName,
    mimeType: fileRecord.mimeType,
    size: fileRecord.size,
    fileType: fileRecord.fileType,
  }, 'File uploaded', 201);
});

const getFiles = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  const query = { isDeleted: false };
  if (req.user.role !== 'admin') {
    query.uploadedBy = req.userId;
  }

  const total = await FileUpload.countDocuments(query);
  const files = await FileUpload.find(query)
    .populate('uploadedBy', 'username firstName lastName')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  ApiResponse.paginated(res, { files }, total, Number(page), Number(limit));
});

const deleteFile = asyncHandler(async (req, res) => {
  const fileRecord = await FileUpload.findById(req.params.id);
  if (!fileRecord) {
    throw new ApiError(404, 'File not found');
  }

  await cloudinary.uploader.destroy(fileRecord.publicId);
  fileRecord.isDeleted = true;
  await fileRecord.save();

  ApiResponse.success(res, null, 'File deleted');
});

module.exports = {
  uploadFile,
  getFiles,
  deleteFile,
};
