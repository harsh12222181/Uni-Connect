const { createGuestUser } = require('../utils/guestManager');

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json(req.user);
};

// POST /api/auth/guest
const guestLogin = async (req, res) => {
  try {
    const guest = createGuestUser(req.body || {});
    const token = `guest-token:${guest.id}`;

    // Clear match cache across the board so everyone's match list refreshes with the new guest
    const { invalidateMatchCache } = require('./userController');
    invalidateMatchCache();

    // Broadcast new guest arrival via socket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('guest:joined', { guest });
    }

    res.json({
      token,
      user: guest,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create guest session' });
  }
};

module.exports = { getMe, guestLogin };

