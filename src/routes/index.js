const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController.js');
const authMiddleware = require('../middlewares/AuthMiddleware.js');
const protectedRoutes = require('./protected');

// Registro / Login / Logout
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/logout', authMiddleware, authController.logout);

// Rotas protegidas
router.use('/protected', authMiddleware, protectedRoutes);

module.exports = router;
