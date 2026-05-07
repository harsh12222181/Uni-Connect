const { formatUserForFrontend } = require('../utils/userFormatter');

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json(formatUserForFrontend(req.user));
};

module.exports = { getMe };

