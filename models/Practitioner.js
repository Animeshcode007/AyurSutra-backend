const mongoose = require('mongoose');

const PractitionerSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    specialties: [String],
    availability: [
        {
            day: String, // e.g. 'monday'
            slots: [{ start: String, end: String }] // '09:00' '12:00' (UTC simplified)
        }
    ]
});

module.exports = mongoose.model('Practitioner', PractitionerSchema);
