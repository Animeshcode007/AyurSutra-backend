const mongoose = require('mongoose');

const TherapySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: String,
    durationMinutes: { type: Number, required: true },
    preInstructions: [String],
    postInstructions: [String]
});

module.exports = mongoose.model('Therapy', TherapySchema);
