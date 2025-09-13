const jwtProvider = require('../Infrastructure/Persistence/Providers/JWTProvider.js');
const RedisBlacklist = require('../Infrastructure/Persistence/Redis/RedisTokenBlackListRepository.js');

module.exports = async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers['authorization'] || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token ausente' });
    }
    const token = authHeader.split(' ')[1];

    const isBlacklisted = await RedisBlacklist.isBlacklisted(token);
    if (isBlacklisted) {
      return res.status(401).json({ message: 'Token revogado' });
    }

    let payload;
    try {
      payload = jwtProvider.verify(token);
    } catch (err) {
      return res.status(401).json({ message: 'Token invalido' });
    }

    req.user = payload;
    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro no servidor' });
  }
};
