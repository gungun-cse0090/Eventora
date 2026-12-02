
const eventGrid = document.getElementById('eventGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const registrationGrid = document.getElementById('registrationGrid');
const studentIdInput = document.getElementById('studentIdInput');
const eventForm = document.getElementById('eventForm');
const adminMessage = document.getElementById('adminMessage');

// Club elements
const clubGrid = document.getElementById('clubGrid');
const clubModal = document.getElementById('clubModal');
const clubRegistrationForm = document.getElementById('clubRegistrationForm');
const clubFormMessage = document.getElementById('clubFormMessage');
const clubMessage = document.getElementById('clubMessage');
const selectedClubId = document.getElementById('selectedClubId');
const selectedClubName = document.getElementById('selectedClubName');
const clubSubmitButton = document.getElementById('clubSubmitButton');

let events = [];
let clubs = [];


// ==========================================
// COMMON FUNCTION
// ==========================================

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}


// ==========================================
// EVENT FUNCTIONALITY
// ==========================================

// Event images
function getEventImage(event) {
    const text = `${event.title} ${event.category}`.toLowerCase();

    if (text.includes('dance'))
        return 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&q=80';

    if (text.includes('code') || text.includes('tech'))
        return 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80';

    if (text.includes('rhythm') || text.includes('music') || text.includes('cultural'))
        return 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80';

    if (text.includes('design') || text.includes('workshop'))
        return 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=900&q=80';

    if (text.includes('football') || text.includes('sport'))
        return 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=900&q=80';

    if (text.includes('ai') || text.includes('innovation'))
        return 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80';

    return 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80';
}


// Load events
async function loadEvents() {
    try {
        const response = await fetch('/api/events');

        if (!response.ok) {
            throw new Error('Failed to fetch events');
        }

        events = await response.json();
        filterEvents();

    } catch (error) {
        eventGrid.innerHTML = '<p>Unable to load events.</p>';
        console.error(error);
    }
}


// Display events
function displayEvents(list) {
    if (!list.length) {
        eventGrid.innerHTML = '<p>No events found.</p>';
        return;
    }

    eventGrid.innerHTML = list.map(event => `
        <article class="event-card">

            <img class="event-image"
                 src="${getEventImage(event)}"
                 alt="${escapeHTML(event.title)}"
                 loading="lazy"
                 onerror="this.style.display='none'">

            <span class="event-category">
                ${escapeHTML(event.category)}
            </span>

            <h3>${escapeHTML(event.title)}</h3>

            <p>${escapeHTML(event.description)}</p>

            <div class="event-meta">
                <span>📅 ${escapeHTML(event.event_date)}</span>
                <span>📍 ${escapeHTML(event.venue)}</span>
                <span>👥 ${event.available_seats} seats available</span>
            </div>

            <button class="register-btn"
                ${event.available_seats <= 0 ? 'disabled' : ''}
                onclick="registerForEvent('${event._id}')">

                ${event.available_seats <= 0 ? 'Sold Out' : 'Register Now'}

            </button>

        </article>
    `).join('');
}


// Search and category filter
function filterEvents() {
    const search = searchInput.value.toLowerCase().trim();
    const category = categoryFilter.value;

    const filtered = events.filter(event => {

        const matchesSearch =
            event.title.toLowerCase().includes(search) ||
            event.venue.toLowerCase().includes(search) ||
            event.description.toLowerCase().includes(search);

        const matchesCategory =
            category === 'all' || event.category === category;

        return matchesSearch && matchesCategory;
    });

    displayEvents(filtered);
}


// Register student for event
async function registerForEvent(eventId) {
    const studentId = studentIdInput.value.trim();

    if (!studentId) {
        alert('Enter your student ID in the My Registrations section first.');
        document.getElementById('my-events').scrollIntoView();
        studentIdInput.focus();
        return;
    }

    try {
        const response = await fetch('/api/registrations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                student_id: studentId,
                event_id: eventId
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || 'Registration failed.');
            return;
        }

        alert(result.message);

        await loadEvents();
        await loadRegistrations();

    } catch (error) {
        alert('Unable to connect to server.');
        console.error(error);
    }
}


// Load student registrations
async function loadRegistrations() {
    const studentId = studentIdInput.value.trim();

    if (!studentId) {
        registrationGrid.innerHTML =
            '<p>Please enter your student ID.</p>';
        return;
    }

    try {
        const response = await fetch(
            `/api/registrations/${encodeURIComponent(studentId)}`
        );

        if (!response.ok) {
            throw new Error('Failed to fetch registrations');
        }

        const registrations = await response.json();

        if (!registrations.length) {
            registrationGrid.innerHTML =
                '<p>No registrations found for this student ID.</p>';
            return;
        }

        registrationGrid.innerHTML = registrations.map(item => {
            const event = item.event;

            if (!event) return '';

            return `
                <div class="registration-card">

                    <span class="event-category">
                        ${escapeHTML(event.category)}
                    </span>

                    <h3>${escapeHTML(event.title)}</h3>

                    <p>📅 ${escapeHTML(event.event_date)}</p>
                    <p>📍 ${escapeHTML(event.venue)}</p>

                    <button class="cancel-btn"
                        onclick="cancelRegistration('${item.id}')">

                        Cancel Registration

                    </button>

                </div>
            `;
        }).join('');

    } catch (error) {
        registrationGrid.innerHTML =
            '<p>Unable to load registrations.</p>';

        console.error(error);
    }
}


// Cancel event registration
async function cancelRegistration(id) {
    if (!confirm('Cancel this event registration?')) return;

    try {
        const response = await fetch(`/api/registrations/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || 'Cancellation failed.');
            return;
        }

        alert(result.message);

        await loadEvents();
        await loadRegistrations();

    } catch (error) {
        alert('Unable to connect to server.');
        console.error(error);
    }
}


// Add event
eventForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    const formData = new FormData(eventForm);

    const newEvent = {
        title: formData.get('title').trim(),
        category: formData.get('category'),
        description: formData.get('description').trim(),
        event_date: formData.get('event_date'),
        venue: formData.get('venue').trim(),
        available_seats: Number(formData.get('available_seats'))
    };

    try {
        const response = await fetch('/api/events', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newEvent)
        });

        const result = await response.json();

        if (!response.ok) {
            adminMessage.textContent =
                result.message || 'Unable to add event.';
            return;
        }

        adminMessage.textContent = result.message;

        eventForm.reset();

        await loadEvents();

    } catch (error) {
        adminMessage.textContent = 'Unable to connect to server.';
        console.error(error);
    }
});


// ==========================================
// CLUB FUNCTIONALITY
// ==========================================


// Load clubs from MongoDB
async function loadClubs() {
    try {
        const response = await fetch('/api/clubs');

        if (!response.ok) {
            throw new Error('Unable to fetch clubs');
        }

        clubs = await response.json();

        displayClubs();

    } catch (error) {
        clubGrid.innerHTML =
            '<p>Unable to load campus clubs. Please try again.</p>';

        console.error(error);
    }
}


// Club images
function getClubImage(name) {
    const clubName = name.toLowerCase();

    if (clubName.includes('tech')) {
        return 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80';
    }

    if (clubName.includes('music')) {
        return 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80';
    }

    if (clubName.includes('photography')) {
        return 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=900&q=80';
    }

    if (clubName.includes('sports')) {
        return 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=900&q=80';
    }

    return '';
}


// Club icons
function getClubIcon(name) {
    const clubName = name.toLowerCase();

    if (clubName.includes('tech')) return '⌘';
    if (clubName.includes('music')) return '♫';
    if (clubName.includes('photography')) return '◎';
    if (clubName.includes('sports')) return '⚽';

    return '✦';
}


// Display clubs
function displayClubs() {

    if (!clubs.length) {
        clubGrid.innerHTML = '<p>No clubs available right now.</p>';
        return;
    }

    clubGrid.innerHTML = clubs.map(club => {

        const isFull = club.available_seats <= 0;

        return `
            <article class="club-card">

                <img
                    class="club-image"
                    src="${getClubImage(club.name)}"
                    alt="${escapeHTML(club.name)}"
                    loading="lazy"
                    onerror="this.style.display='none'"
                >

                <div class="club-content">

                    <span class="club-icon">
                        ${getClubIcon(club.name)}
                    </span>

                    <h3>${escapeHTML(club.name)}</h3>

                    <p>${escapeHTML(club.description)}</p>

                    <div class="club-seats">
                        <span>Available Seats</span>

                        <strong>
                            ${club.total_seats - club.available_seats}/${club.total_seats} filled
                        </strong>
                    </div>

                    <p class="club-remaining">
                        ${club.available_seats} seats remaining
                    </p>

                    <button
                        class="join-club-btn"
                        onclick="openClubModal('${club._id}')"
                        ${isFull ? 'disabled' : ''}
                    >
                        ${isFull ? 'Registration Closed' : 'Join Club'}
                    </button>

                </div>

            </article>
        `;

    }).join('');
}


// Open registration modal
function openClubModal(clubId) {

    const club = clubs.find(item => item._id === clubId);

    if (!club) {
        alert('Club not found.');
        return;
    }

    if (club.available_seats <= 0) {
        alert('Sorry! This club is full.');
        return;
    }

    selectedClubId.value = club._id;
    selectedClubName.textContent = club.name;

    clubFormMessage.textContent = '';

    clubRegistrationForm.reset();

    // Restore selected club after resetting form
    selectedClubId.value = club._id;

    clubModal.classList.add('active');
    clubModal.setAttribute('aria-hidden', 'false');

    document.body.style.overflow = 'hidden';

    document.getElementById('clubStudentName').focus();
}


// Close registration modal
function closeClubModal() {

    clubModal.classList.remove('active');
    clubModal.setAttribute('aria-hidden', 'true');

    document.body.style.overflow = '';

    clubRegistrationForm.reset();

    clubFormMessage.textContent = '';

    clubSubmitButton.disabled = false;
    clubSubmitButton.textContent = 'Complete Registration';
}


// Close button
document.getElementById('closeClubModal')
    .addEventListener('click', closeClubModal);


// Close by clicking outside modal
clubModal.addEventListener('click', function(event) {

    if (event.target === clubModal) {
        closeClubModal();
    }

});


// Close modal using Escape key
document.addEventListener('keydown', function(event) {

    if (
        event.key === 'Escape' &&
        clubModal.classList.contains('active')
    ) {
        closeClubModal();
    }

});


// Submit club registration
clubRegistrationForm.addEventListener('submit', async function(event) {

    event.preventDefault();

    const clubId = selectedClubId.value;

    const formData = new FormData(clubRegistrationForm);

    const studentDetails = {
        student_name: formData.get('student_name').trim(),
        student_id: formData.get('student_id').trim(),
        email: formData.get('email').trim(),
        course: formData.get('course').trim(),
        year: formData.get('year')
    };

    clubSubmitButton.disabled = true;
    clubSubmitButton.textContent = 'Submitting...';

    clubFormMessage.textContent = '';

    try {

        const response = await fetch(`/api/clubs/${clubId}/register`, {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(studentDetails)
        });

        const result = await response.json();

        if (!response.ok) {

            clubFormMessage.textContent =
                result.message || 'Registration failed.';

            clubSubmitButton.disabled = false;
            clubSubmitButton.textContent = 'Complete Registration';

            return;
        }

        clubFormMessage.textContent =
            'Registration successful! Welcome to the club.';

        clubFormMessage.style.color = 'green';

        // Refresh live seat counts
        await loadClubs();

        // Keep the success message visible briefly
        clubSubmitButton.textContent = 'Registered Successfully!';

        setTimeout(() => {
            closeClubModal();
        }, 1800);

    } catch (error) {

        clubFormMessage.textContent =
            'Unable to connect to server. Please try again.';

        clubSubmitButton.disabled = false;
        clubSubmitButton.textContent = 'Complete Registration';

        console.error(error);
    }

});


// ==========================================
// EVENT LISTENERS
// ==========================================

searchInput.addEventListener('input', filterEvents);

categoryFilter.addEventListener('change', filterEvents);

document.getElementById('loadRegistrations')
    .addEventListener('click', loadRegistrations);


// ==========================================
// START APPLICATION
// ==========================================

loadEvents();
loadClubs();
