const Session = require('../models/Session');
const Practitioner = require('../models/Practitioner');
const Therapy = require('../models/Therapy');
const { addMinutes } = require('date-fns');
const { emitToUser } = require('./socket');
const Notification = require('../models/Notification');
const transporter = require('../config/mail');
const User = require('../models/User');

/**
 * scheduleTherapy({ patientId, therapyId, preferredDays, preferredTimeRange })
 * Naive scheduler: looks ahead next 14 days for first free slot among practitioners with specialty
 */
async function scheduleTherapy({ patientId, therapyId, preferredDays = [], preferredTimeRange = null }) {
    const therapy = await Therapy.findById(therapyId);
    if (!therapy) throw new Error('Therapy not found');

    const practitioners = await Practitioner.find({ specialties: therapy.name }).populate('user');
    if (!practitioners || practitioners.length === 0) throw new Error('No practitioner available');

    const now = new Date();

    for (let d = 0; d < 14; d++) {
        const candidateDay = addMinutes(now, d * 24 * 60);
        const weekday = candidateDay.toLocaleString('en-US', { weekday: 'long' }).toLowerCase();

        if (preferredDays.length && !preferredDays.includes(weekday)) continue;

        for (const prac of practitioners) {
            const dayAvail = (prac.availability || []).find(a => (a.day || '').toLowerCase() === weekday);
            if (!dayAvail) continue;

            for (const slot of dayAvail.slots || []) {
                // Build startAt using candidateDay date + slot.start (HH:mm)
                const yyyyMmDd = candidateDay.toISOString().slice(0, 10);
                // Interpret slot.start as HH:mm in UTC for simplicity
                const startAt = new Date(`${yyyyMmDd}T${slot.start}:00.000Z`);
                const endAt = addMinutes(startAt, therapy.durationMinutes);

                // Check overlap
                const overlapping = await Session.findOne({
                    practitioner: prac._id,
                    startAt: { $lt: endAt },
                    endAt: { $gt: startAt },
                    status: { $ne: 'cancelled' }
                });

                if (!overlapping && startAt > new Date()) {
                    const session = await Session.create({
                        therapy: therapy._id,
                        patient: patientId,
                        practitioner: prac._id,
                        startAt,
                        endAt
                    });

                    // create in-app notification
                    await Notification.create({
                        user: patientId,
                        title: 'Session scheduled',
                        body: `Your ${therapy.name} session is scheduled on ${startAt.toISOString()}`,
                        channel: 'inapp',
                        meta: { sessionId: session._id }
                    });

                    // emit real-time
                    emitToUser(patientId.toString(), 'notification', {
                        title: 'Session scheduled',
                        body: `Your ${therapy.name} session is scheduled on ${startAt.toISOString()}`,
                        sessionId: session._id
                    });

                    // send email (best-effort)
                    try {
                        const user = await User.findById(patientId);
                        if (user && user.email) {
                            await transporter.sendMail({
                                from: process.env.EMAIL_FROM,
                                to: user.email,
                                subject: `Panchakarma: Your session scheduled`,
                                text: `Dear ${user.name},\n\nYour ${therapy.name} session is scheduled on ${startAt.toISOString()}.\n\nPre-procedure: ${therapy.preInstructions?.join(', ') || 'N/A'}\n\nRegards,\nPanchakarma Center`
                            });
                        }
                    } catch (e) {
                        console.warn('Email send failed', e.message);
                    }

                    return session;
                }
            }
        }
    }

    throw new Error('No free slots in next 14 days');
}

module.exports = { scheduleTherapy };
