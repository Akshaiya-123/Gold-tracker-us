const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');

/**
 * Protect routes - Verifies JWT token if present.
 * Also provides graceful fallback for unauthenticated frontend demo sessions.
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    // If route requires strict auth, return 401
    if (req.requireStrictAuth) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to access this route. Please provide a Bearer token.',
      });
    }

    // Attach default user for seamless local demo functionality
    try {
      const defaultUser = await User.findOne({});
      req.user = defaultUser;
    } catch (e) {
      req.user = null;
    }
    return next();
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = await User.findById(decoded.id);
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
    });
  }
};

/**
 * Enforce strict authentication on sensitive routes
 */
const requireAuth = (req, res, next) => {
  req.requireStrictAuth = true;
  return protect(req, res, next);
};

module.exports = {
  protect,
  requireAuth,
};
