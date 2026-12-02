# Eventora – Campus Event Management System

Eventora is a web-based Campus Event Management System designed to make college event discovery and club registration easier for students.

The platform allows students to explore upcoming college events, register for events, browse different clubs, and manage their registrations through a simple interface.

## Features

- **Event Management:** View and explore available college events.
- **Search and Filter:** Find events based on keywords and categories.
- **Event Registration:** Register for events using a student ID.
- **My Events:** View registered events.
- **Event Cancellation:** Cancel an existing event registration.
- **Club Management:** Browse available college clubs.
- **Club Registration:** Register for clubs with student details.
- **Seat Management:** Track available seats for events and clubs.
- **Admin Event Management:** Add new events through the admin panel.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Server and API development |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Git & GitHub | Version control |

## Project Structure

```text
Eventora/
│
├── config/
│   └── db.js
│
├── models/
│   ├── Event.js
│   ├── Registration.js
│   ├── Club.js
│   └── ClubRegistration.js
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
├── seed.js
└── seedClubs.js
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/gungun-cse0090/Eventora.git
```

### 2. Open the project folder

```bash
cd Eventora
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
```

Replace the placeholder with your own MongoDB connection string.

**Important:** Never upload your `.env` file or database credentials to GitHub.

### 5. Start the server

```bash
node server.js
```

### 6. Open the application

Visit:

```text
http://localhost:3000
```

## Git Branches

This project uses separate branches for development and the stable version.

- `main` – Main project branch.
- `eventora-development` – Development and updates branch.

## Team

**Project:** Eventora – Campus Event Management System

**Repository:** [GitHub – Eventora](https://github.com/gungun-cse0090/Eventora)

---

*Developed as a college project to simplify campus event discovery and club registration.*
