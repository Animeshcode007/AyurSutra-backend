const express = require('express');
const auth = require('../middlewares/auth');
const Notification = require('../models/Notification');
const { emitToUser } = require('../services/socket');

const router = express.Router();

// List notifications for user
router.get('/', auth, async (req, res) => {
    try {
        const notes = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(notes);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

// Mark read
router.patch('/:id/read', auth, async (req, res) => {
    try {
        const note = await Notification.findById(req.params.id);
        if (!note) return res.status(404).json({ message: 'Not found' });
        if (note.user.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
        note.read = true;
        await note.save();
        // emit update
        emitToUser(req.user.id.toString(), 'notification-read', { id: note._id });
        res.json(note);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
