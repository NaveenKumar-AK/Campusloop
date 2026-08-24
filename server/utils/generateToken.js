const jwt = require('jsonwebtoken');

/**
 * Generate JWT token for authenticated user
 * @param {string} id - User MongoDB ObjectId
 * @returns {string} Signed JWT token string
 */
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'fallback_secret_for_development_campusloop',
    {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    }
  );
};

module.exports = generateToken;
