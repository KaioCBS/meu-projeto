const jwt = require('jsonwebtoken');
require('dotenv').config();
const SECRET = process.env.JWT_SECRET || 'super_secreto';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

class JWTProvider {
  sign(payload) {
    return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
  }
  verify(token) {
    return jwt.verify(token, SECRET);
  }
  decode(token) {
    return jwt.decode(token);
  }
}

module.exports = new JWTProvider();
