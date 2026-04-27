const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
  getReferrals,
  createReferral,
  getReferralById,
  deleteReferral,
  applyToReferral,
} = require('../controllers/referralController');

router.get('/', authMiddleware, getReferrals);
router.post('/', authMiddleware, createReferral);
router.get('/:id', authMiddleware, getReferralById);
router.delete('/:id', authMiddleware, deleteReferral);
router.post('/:id/apply', authMiddleware, applyToReferral);

module.exports = router;
