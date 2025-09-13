const express = require('express');
const router = express.Router();

router.get('/profile', (req, res) => {
  res.json({
    message: 'rota protegida',
    user: req.user
  });
});

module.exports = router;
