const { client } = require('./RedisClient');
const PREFIX = 'bl:';

class RedisTokenBlacklistRepository {
  async isBlacklisted(token) {
    if (!token) return false;
    const value = await client.get(PREFIX + token);
    return !!value;
  }

  async blacklistToken(token, ttlSeconds) {
    if (!token) return;
    if (ttlSeconds <= 0) return;
    await client.set(PREFIX + token, '1', { EX: ttlSeconds });
  }
}

module.exports = new RedisTokenBlacklistRepository();
