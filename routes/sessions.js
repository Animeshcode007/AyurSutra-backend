const express = require('express');
const auth = require('../middlewares/auth');
const Session = require('../models/Session');
const { scheduleTherapy } = require('../services/scheduler');
const Feedback = require('../models/Feedback');
const Practitioner = require('../models/Practitioner');

const router = express.Router();

// Schedule (automated)
router.post('/schedule', auth, async (req, res) => {
    try {
        // expected body: { therapyId, preferredDays, preferredTimeRange }
        const payload = {
            patientId: req.user.id,
            therapyId: req.body.therapyId,
            preferredDays: req.body.preferredDays || [],
            preferredTimeRange: req.body.preferredTimeRange || null
        };
        const session = await scheduleTherapy(payload);
        res.json(session);
    } catch (e) {
        console.error(e);
        res.status(400).json({ message: e.message || 'Scheduling failed' });
    }
});

// List user sessions
router.get('/', auth, async (req, res) => {
    try {
        const filter = {};
        if (req.user.role === 'patient') filter.patient = req.user.id;
        if (req.user.role === 'practitioner') {
            const prac = await Practitioner.findOne({ user: req.user.id });
            if (prac) filter.practitioner = prac._id;
        }
        const sessions = await Session.find(filter).populate('therapy patient practitioner').sort({ startAt: 1 });
        res.json(sessions);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get session detail
router.get('/:id', auth, async (req, res) => {
    try {
        const session = await Session.findById(req.params.id).populate('therapy patient practitioner');
        if (!session) return res.status(404).json({ message: 'Not found' });
        res.json(session);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update status (practitioner or admin)
router.patch('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const session = await Session.findById(req.params.id);
        if (!session) return res.status(404).json({ message: 'Not found' });

        if (req.user.role === 'practitioner') {
            // ensure practitioner owns this session
            const prac = await Practitioner.findOne({ user: req.user.id });
            if (!prac || prac._id.toString() !== session.practitioner.toString()) {
                return res.status(403).json({ message: 'Forbidden' });
            }
        } else if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        session.status = status;
        await session.save();
        res.json(session);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

// Feedback submission
router.post('/:id/feedback', auth, async (req, res) => {
    try {
        const sessionId = req.params.id;
        const session = await Session.findById(sessionId);
        if (!session) return res.status(404).json({ message: 'Not found' });

        // patient only
        if (req.user.id !== session.patient.toString()) return res.status(403).json({ message: 'Forbidden' });

        const feedback = await Feedback.create({
            session: sessionId,
            patient: req.user.id,
            rating: req.body.rating,
            notes: req.body.notes,
            vitalsFeedback: req.body.vitalsFeedback
        });

        res.json(feedback);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
