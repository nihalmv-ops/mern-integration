const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

/**
 * Protect routes by verifying the Bearer JWT from the Authorization header
 * and attaching the authenticated user document to req.user.
 * Authorization header-ൽ നിന്നുള്ള JWT token പരിശോധിച്ച് req.user-ലേക്ക് ഉപയോക്താവിനെ ചേർക്കുന്ന middleware
 */
const protect = async (req, res, next) => {
  const authorizationHeader = req.headers.authorization;

  // Reject missing Authorization header
  if (!authorizationHeader || !authorizationHeader.trim()) {
    return res.status(401).json({
      success: false,
      message: 'Authorization token is required',
    });
  }

  const parts = authorizationHeader.trim().split(/\s+/);

  // Validate Bearer <token> header format
  if (parts[0] !== 'Bearer' || parts.length > 2) {
    return res.status(401).json({
      success: false,
      message: 'Invalid authorization header format',
    });
  }

  const token = parts[1];

  // Reject empty Bearer token (e.g. "Authorization: Bearer")
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authorization token is required',
    });
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error('JWT_SECRET is not configured'));
  }

  let decoded;

  // Verify token signature and expiration (token വ്യാജമല്ലെന്നും കാലാവധി കഴിഞ്ഞിട്ടില്ലെന്നും പരിശോധിക്കുന്നു)
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (jwtError) {
    if (jwtError.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }

  // Validate decoded user ID before querying MongoDB
  if (
    !decoded ||
    typeof decoded.id !== 'string' ||
    !mongoose.Types.ObjectId.isValid(decoded.id)
  ) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token payload',
    });
  }

  // Look up user in MongoDB; forward unexpected DB errors to centralized error middleware
  try {
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found or no longer authorized',
      });
    }

    // Attach authenticated user to the current request (നിലവിലെ request-ലേക്ക് മാത്രം user-നെ ചേർക്കുന്നു)
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { protect };
