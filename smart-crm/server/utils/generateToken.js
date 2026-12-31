const jwt = require('jsonwebtoken');

/**
 * Generate a signed JSON Web Token (JWT) containing only the user's MongoDB ID.
 * Note: JWT is signed (not encrypted) so never place passwords or sensitive data inside it.
 * ഉപയോക്താവിന്റെ തിരിച്ചറിയലിനായി JWT token നിർമ്മിക്കുന്നു (password ഇതിൽ ഉൾപ്പെടുത്തരുത്).
 */
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: '7d',
  });
};

module.exports = generateToken;
