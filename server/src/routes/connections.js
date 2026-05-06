const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
  sendRequest,
  acceptRequest,
  rejectRequest,
  updateCircle,
  getMyConnections,
  getPendingRequests,
} = require('../controllers/connectionController');

router.get('/', authMiddleware, getMyConnections);
router.get('/pending', authMiddleware, getPendingRequests);
router.post('/request', authMiddleware, sendRequest);
router.put('/:id/accept', authMiddleware, acceptRequest);
router.put('/:id/reject', authMiddleware, rejectRequest);
router.put('/:id/circle', authMiddleware, updateCircle);

module.exports = router;
