
require('dotenv').config();

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const connectDB = require('./config/db');

const Event = require('./models/Event');
const Registration = require('./models/Registration');
const Club = require('./models/Club');
const ClubRegistration = require('./models/ClubRegistration');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


// ==========================================
// SERVER STATUS
// ==========================================

app.get('/api/status', (req, res) => {
    res.json({
        message: 'Eventora server is running.'
    });
});


// ==========================================
// EVENT ROUTES
// ==========================================

// Get all events
app.get('/api/events', async (req, res) => {
    try {
        const events = await Event.find().sort({ event_date: 1 });
        res.json(events);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to fetch events.'
        });
    }
});


// Add new event
app.post('/api/events', async (req, res) => {
    try {
        const {
            title,
            category,
            description,
            event_date,
            venue,
            available_seats
        } = req.body;

        if (
            !title?.trim() ||
            !category ||
            !description?.trim() ||
            !event_date ||
            !venue?.trim() ||
            available_seats === undefined
        ) {
            return res.status(400).json({
                message: 'Please fill in all fields.'
            });
        }

        const seats = Number(available_seats);

        if (!Number.isInteger(seats) || seats < 0) {
            return res.status(400).json({
                message: 'Seats must be a non-negative integer.'
            });
        }

        const event = await Event.create({
            title: title.trim(),
            category,
            description: description.trim(),
            event_date,
            venue: venue.trim(),
            available_seats: seats
        });

        res.status(201).json({
            message: 'Event added successfully!',
            event
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to add event.'
        });
    }
});


// Delete event
app.delete('/api/events/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        await Registration.deleteMany({
            event_id: event._id
        });

        await Event.findByIdAndDelete(event._id);

        res.json({
            message: 'Event deleted successfully.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to delete event.'
        });
    }
});


// Register for event
app.post('/api/registrations', async (req, res) => {
    try {
        const student_id = String(req.body.student_id || '').trim();
        const event_id = req.body.event_id;

        if (!student_id || !event_id) {
            return res.status(400).json({
                message: 'Student ID and event ID are required.'
            });
        }

        if (!mongoose.isValidObjectId(event_id)) {
            return res.status(400).json({
                message: 'Invalid event ID.'
            });
        }

        const alreadyRegistered = await Registration.findOne({
            student_id,
            event_id
        });

        if (alreadyRegistered) {
            return res.status(400).json({
                message: 'You are already registered for this event.'
            });
        }

        const event = await Event.findOneAndUpdate(
            {
                _id: event_id,
                available_seats: { $gt: 0 }
            },
            {
                $inc: { available_seats: -1 }
            },
            {
                returnDocument: 'after'
            }
        );

        if (!event) {
            return res.status(400).json({
                message: 'No seats available or event not found.'
            });
        }

        try {
            const registration = await Registration.create({
                student_id,
                event_id
            });

            res.status(201).json({
                message: 'Registration successful!',
                registration
            });

        } catch (error) {
            await Event.findByIdAndUpdate(event_id, {
                $inc: { available_seats: 1 }
            });

            if (error.code === 11000) {
                return res.status(400).json({
                    message: 'You are already registered for this event.'
                });
            }

            throw error;
        }

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Registration failed.'
        });
    }
});


// Get registrations for a student
app.get('/api/registrations/:student_id', async (req, res) => {
    try {
        const registrations = await Registration.find({
            student_id: req.params.student_id
        }).populate('event_id');

        const result = registrations
            .filter(r => r.event_id)
            .map(r => ({
                id: r._id,
                student_id: r.student_id,
                registered_at: r.registered_at,
                event: r.event_id
            }));

        res.json(result);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to fetch registrations.'
        });
    }
});


// Cancel event registration
app.delete('/api/registrations/:id', async (req, res) => {
    try {
        const registration = await Registration.findById(req.params.id);

        if (!registration) {
            return res.status(404).json({
                message: 'Registration not found.'
            });
        }

        await Registration.findByIdAndDelete(registration._id);

        await Event.findByIdAndUpdate(registration.event_id, {
            $inc: { available_seats: 1 }
        });

        res.json({
            message: 'Registration cancelled successfully.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to cancel registration.'
        });
    }
});


// ==========================================
// CLUB ROUTES
// ==========================================

// Get all clubs
app.get('/api/clubs', async (req, res) => {
    try {
        const clubs = await Club.find().sort({ name: 1 });

        res.json(clubs);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to fetch clubs.'
        });
    }
});


// Register student in a club
app.post('/api/clubs/:id/register', async (req, res) => {
    try {
        const club_id = req.params.id;

        const student_name = String(req.body.student_name || '').trim();
        const student_id = String(req.body.student_id || '').trim();
        const email = String(req.body.email || '').trim().toLowerCase();
        const course = String(req.body.course || '').trim();
        const year = String(req.body.year || '').trim();

        // Validate student details
        if (
            !student_name ||
            !student_id ||
            !email ||
            !course ||
            !year
        ) {
            return res.status(400).json({
                message: 'Please fill in all student details.'
            });
        }

        // Validate email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Please enter a valid email address.'
            });
        }

        // Validate club ID
        if (!mongoose.isValidObjectId(club_id)) {
            return res.status(400).json({
                message: 'Invalid club ID.'
            });
        }

        // Check duplicate registration
        const alreadyRegistered = await ClubRegistration.findOne({
            student_id,
            club_id
        });

        if (alreadyRegistered) {
            return res.status(409).json({
                message: 'You are already registered in this club.'
            });
        }

        // Reserve seat atomically
        const club = await Club.findOneAndUpdate(
            {
                _id: club_id,
                available_seats: { $gt: 0 }
            },
            {
                $inc: { available_seats: -1 }
            },
            {
                returnDocument: 'after'
            }
        );

        if (!club) {
            return res.status(400).json({
                message: 'This club is full or does not exist.'
            });
        }

        try {
            const registration = await ClubRegistration.create({
                student_name,
                student_id,
                email,
                course,
                year,
                club_id
            });

            return res.status(201).json({
                message: 'Club registration successful!',
                registration,
                available_seats: club.available_seats,
                total_seats: club.total_seats
            });

        } catch (error) {
            // Restore seat if registration fails
            await Club.findByIdAndUpdate(club_id, {
                $inc: { available_seats: 1 }
            });

            if (error.code === 11000) {
                return res.status(409).json({
                    message: 'You are already registered in this club.'
                });
            }

            throw error;
        }

    } catch (error) {
        console.error('Club registration error:', error);

        res.status(500).json({
            message: 'Club registration failed.'
        });
    }
});


// Admin: Get registrations for a club
app.get('/api/clubs/:id/registrations', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid club ID.'
            });
        }

        const registrations = await ClubRegistration.find({
            club_id: req.params.id
        }).sort({ registered_at: -1 });

        res.json(registrations);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to fetch club registrations.'
        });
    }
});


// ==========================================
// START SERVER AFTER DATABASE CONNECTION
// ==========================================

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Eventora running at http://localhost:${PORT}`);
        });
    })
    .catch(error => {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    });
