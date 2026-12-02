const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
    student_id: {
        type: String,
        required: true,
        trim: true
    },
    event_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    registered_at: {
        type: Date,
        default: Date.now
    }
});

registrationSchema.index(
    { student_id: 1, event_id: 1 },
    { unique: true }
);

module.exports = mongoose.model('Registration', registrationSchema);