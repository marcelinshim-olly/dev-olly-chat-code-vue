const { Router } = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { uploadProfilePicture } = require('../middleware/upload.middleware');
const controller = require('../controllers/user.controller');

const router = Router();

router.get('/search', authenticate, controller.searchUsers);
router.get('/', authenticate, authorize('admin'), controller.getAllUsers);
router.get('/:id', authenticate, controller.getUserById);
router.post('/:id/profile-picture', authenticate, uploadProfilePicture.single('profilePicture'), controller.uploadProfilePicture);
router.patch('/:id/status', authenticate, authorize('admin'), controller.updateUserStatus);
router.delete('/:id', authenticate, authorize('admin'), controller.deleteUser);

module.exports = router;
