const rateLimit = require('express-rate-limit');

const isLocalhost = (req) => {
  const ip = req.ip || req.connection?.remoteAddress || '';
  return (
    process.env.NODE_ENV !== 'production' ||
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip === '::ffff:127.0.0.1' ||
    ip.includes('localhost')
  );
};

/**
 * Auth limiter – generous limits for login/register
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 50 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => isLocalhost(req),
  message: {
    message: 'Too many authentication attempts, please try again in a few minutes.',
  },
  skipSuccessfulRequests: true,
});

/**
 * General API limiter – high threshold to support real-time interactive polling & networking
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 1000 : 3000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => isLocalhost(req),
  message: {
    message: 'Too many requests, please slow down.',
  },
});

module.exports = { authLimiter, apiLimiter };
