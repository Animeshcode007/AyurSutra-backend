// routes/admin.js
const express = require('express');
const { verifyToken, requireRole } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

router.use(verifyToken, requireRole('admin'));

// Example: admin can list all doctors
router.get('/doctors', async (req, res) => {
  const doctors = await User.find({ role: 'doctor' }).select('-password');
  res.json({ doctors });
});

// Example: admin can create a doctor
router.post('/doctor', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email exists' });

    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashed, role: 'doctor' });
    await user.save();
    res.status(201).json({ message: 'Doctor created', user: { id: user._id, name: user.name, email: user.email }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
