const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
  sendRequest,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  updateCircle,
  getMyConnections,
  getPendingRequests,
  getSentRequests,
} = require('../controllers/connectionController');

router.get('/', authMiddleware, getMyConnections);
router.get('/pending', authMiddleware, getPendingRequests);
router.get('/sent', authMiddleware, getSentRequests);
router.post('/request', authMiddleware, sendRequest);
router.put('/:id/accept', authMiddleware, acceptRequest);
router.put('/:id/reject', authMiddleware, rejectRequest);
router.delete('/:id/cancel', authMiddleware, cancelRequest);
router.put('/:id/circle', authMiddleware, updateCircle);

module.exports = router;
