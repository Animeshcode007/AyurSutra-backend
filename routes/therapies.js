const express = require('express');
const Therapy = require('../models/Therapy');
const auth = require('../middlewares/auth');

const router = express.Router();

// List therapies
router.get('/', async (req, res) => {
    try {
        const therapies = await Therapy.find();
        res.json(therapies);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get therapy
router.get('/:id', async (req, res) => {
    try {
        const therapy = await Therapy.findById(req.params.id);
        if (!therapy) return res.status(404).json({ message: 'Not found' });
        res.json(therapy);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin: create therapy (protected)
router.post('/', auth, async (req, res) => {
    try {
        // Basic role check - in production build proper RBAC
        if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
        const therapy = await Therapy.create(req.body);
        res.json(therapy);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
