const rateLimit = require('express-rate-limit');

/**
 * Auth limiter – 15 requests per 15 minutes per IP
 * Applied to /api/auth/login and /api/auth/register
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
  skipSuccessfulRequests: false,
});

/**
 * General API limiter – 100 requests per 15 minutes per IP
 * Applied to all /api/* routes
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many requests, please slow down.',
  },
});

module.exports = { authLimiter, apiLimiter };
