
const mongoose = require('mongoose');

const clubRegistrationSchema = new mongoose.Schema({
    student_name: {
        type: String,
        required: true,
        trim: true
    },
    student_id: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    course: {
        type: String,
        required: true,
        trim: true
    },
    year: {
        type: String,
        required: true
    },
    club_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Club',
        required: true
    },
    registered_at: {
        type: Date,
        default: Date.now
    }
});

// One student can register only once in the same club
clubRegistrationSchema.index(
    { student_id: 1, club_id: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    'ClubRegistration',
    clubRegistrationSchema
);
