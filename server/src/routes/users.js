const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { uploadCV: multerCV, uploadAvatar: multerAvatar } = require('../middleware/upload');
const {
  getMyProfile,
  updateProfile,
  uploadCV,
  uploadAvatar,
  getMatches,
  getAllUsers,
  getUserById,
} = require('../controllers/userController');

router.get('/me', authMiddleware, getMyProfile);
router.put('/me', authMiddleware, updateProfile);
router.post('/upload-cv', authMiddleware, multerCV.single('cv'), uploadCV);
router.post('/upload-avatar', authMiddleware, multerAvatar.single('avatar'), uploadAvatar);
router.get('/matches', authMiddleware, getMatches);
router.get('/', authMiddleware, getAllUsers);
router.get('/:id', authMiddleware, getUserById);

module.exports = router;
