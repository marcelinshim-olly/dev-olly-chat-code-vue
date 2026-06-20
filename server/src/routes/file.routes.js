const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');
const controller = require('../controllers/file.controller');

const router = Router();

router.post('/upload', authenticate, upload.single('file'), controller.uploadFile);
router.get('/', authenticate, controller.getFiles);
router.delete('/:id', authenticate, controller.deleteFile);

module.exports = router;
