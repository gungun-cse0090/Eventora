require('dotenv').config();

const connectDB = require('./config/db');
const Event = require('./models/Event');

const sampleEvents = [
    {
        title: 'CodeSprint 2026',
        category: 'Technology',
        description: 'A coding challenge where students build creative solutions to real-world problems.',
        event_date: '2026-12-12',
        venue: 'Innovation Lab',
        available_seats: 50
    },
    {
        title: 'Rhythm & Roots',
        category: 'Cultural',
        description: 'An evening celebrating music, dance and cultural performances.',
        event_date: '2026-12-15',
        venue: 'University Auditorium',
        available_seats: 120
    },
    {
        title: 'Design Your Future',
        category: 'Workshop',
        description: 'Learn UI design, creativity and user experience fundamentals.',
        event_date: '2026-12-18',
        venue: 'Seminar Hall 2',
        available_seats: 35
    },
    {
        title: 'Campus Football Cup',
        category: 'Sports',
        description: 'Join an exciting campus football tournament.',
        event_date: '2026-12-20',
        venue: 'Sports Ground',
        available_seats: 40
    },
    {
        title: 'AI & Innovation Meetup',
        category: 'Technology',
        description: 'Explore artificial intelligence and student innovation.',
        event_date: '2026-12-22',
        venue: 'Tech Block',
        available_seats: 60
    },
    {
        title: 'Photography Walk',
        category: 'Workshop',
        description: 'Explore photography techniques and capture campus moments.',
        event_date: '2026-12-25',
        venue: 'Central Campus',
        available_seats: 25
    }
];

async function seedEvents() {
    try {
        await connectDB();

        const count = await Event.countDocuments();

        if (count > 0) {
            console.log('Events already exist. No data added.');
            process.exit(0);
        }

        await Event.insertMany(sampleEvents);

        console.log('Sample events added successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seed failed:', error.message);
        process.exit(1);
    }
}

seedEvents();