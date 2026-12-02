
require('dotenv').config();

const mongoose = require('mongoose');
const Club = require('./models/Club');

const clubs = [
    {
        name: 'Tech & Coding',
        description: 'Explore coding, programming and technology.',
        total_seats: 30,
        available_seats: 30
    },
    {
        name: 'Music & Arts',
        description: 'Explore music, creativity and artistic skills.',
        total_seats: 30,
        available_seats: 30
    },
    {
        name: 'Photography',
        description: 'Capture moments and learn photography.',
        total_seats: 30,
        available_seats: 30
    },
    {
        name: 'Sports Club',
        description: 'Participate in sports and fitness activities.',
        total_seats: 30,
        available_seats: 30
    }
];

async function seedClubs() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected');

        for (const club of clubs) {
            await Club.findOneAndUpdate(
                { name: club.name },
                { $setOnInsert: club },
                { upsert: true, returnDocument: 'after' }
            );
        }

        console.log('All clubs added successfully!');
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedClubs();
