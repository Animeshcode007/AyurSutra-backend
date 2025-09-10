// routes/doctor.js
const express = require('express');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken, requireRole('doctor'));

// Example: get doctor's profile
router.get('/profile', (req, res) => {
  // req.user contains id and role from token
  res.json({ message: `Hello Doctor ${req.user.name}`, user: req.user });
});

module.exports = router;
