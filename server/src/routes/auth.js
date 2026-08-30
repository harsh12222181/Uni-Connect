const express = require('express');
const router = express.Router();
const { getMe, guestLogin } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');

router.get('/me', authMiddleware, getMe);
router.post('/guest', guestLogin);

module.exports = router;

