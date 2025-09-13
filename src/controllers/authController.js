const bcrypt = require('bcryptjs');
const sequelize = require('../config/sequelizeConfig');
const UserModelFactory = require('../models/user');
const RedisBlacklist = require('../Infrastructure/Persistence/Redis/RedisTokenBlackListRepository.js');
const jwtProvider = require('../Infrastructure/Persistence/Providers/JWTProvider.js');
const jwt = require('jsonwebtoken');

const User = UserModelFactory(sequelize);

async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email e password sao obrigatorios' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Email ja cadastrado' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const created = await User.create({ name, email, password: hashed });

    return res.status(201).json({ id: created.id, name: created.name, email: created.email });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro no servidor' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'email e password sao obrigatorios' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Credenciais invalidas' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Credenciais invalidas' });
    }

    const payload = { userId: user.id, email: user.email };
    const token = jwtProvider.sign(payload);

    return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro no servidor' });
  }
}

async function logout(req, res) {
  try {
    const authHeader = req.headers['authorization'] || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(400).json({ message: 'Token ausente' });
    }
    const token = authHeader.split(' ')[1];

    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return res.status(200).json({ message: 'Logout realizado com sucesso' });
    }

    const nowInSec = Math.floor(Date.now() / 1000);
    const ttl = decoded.exp - nowInSec;
    if (ttl <= 0) {
      return res.status(200).json({ message: 'Logout realizado (token ja expirado)' });
    }

    await RedisBlacklist.blacklistToken(token, ttl);
    return res.status(200).json({ message: 'Logout realizado com sucesso' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro no servidor' });
  }
}

module.exports = { register, login, logout };
