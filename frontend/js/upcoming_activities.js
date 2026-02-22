// upcoming_activities.js

let currentUser = null;

// -----------------------------
// Load current user from storage
// -----------------------------
function loadCurrentUser() {
    const storedUser =
        localStorage.getItem('healthtrack_user') ||
        sessionStorage.getItem('healthtrack_user');

    if (storedUser) {
        currentUser = JSON.parse(storedUser);
    }
}

// -----------------------------
// Create user-specific storage key
// -----------------------------
function getUserStorageKey(baseKey) {
    if (!currentUser) return baseKey;
    return `${baseKey}_${currentUser.username}`;
}

// -----------------------------
// Grab the UL element
// -----------------------------
const upcomingList = document.getElementById('upcoming-activities-list');

// -----------------------------
// Helper to clear the list
// -----------------------------
function clearUpcomingList() {
    upcomingList.innerHTML = '';
}

// -----------------------------
// Format activity for display
// -----------------------------
function formatActivityDisplay(activity) {
    return `${activity.name} — ${activity.date} • ${activity.time} • ${activity.duration} min`;
}

// -----------------------------
// Add activity to DOM
// -----------------------------
function addActivityToDOM(activity) {
    const li = document.createElement('li');
    li.classList.add('activity-item');
    li.textContent = formatActivityDisplay(activity);
    upcomingList.appendChild(li);
}

// -----------------------------
// Load activities from storage
// -----------------------------
function loadUpcomingActivities() {
    loadCurrentUser();

    if (!currentUser) {
        clearUpcomingList();
        const li = document.createElement('li');
        li.classList.add('empty-message');
        li.textContent = 'Log in to see your upcoming activities.';
        upcomingList.appendChild(li);
        return;
    }

    const storageKey = getUserStorageKey('healthtrack_activities');
    const stored = localStorage.getItem(storageKey);

    let activities = stored ? JSON.parse(stored) : [];

    clearUpcomingList();

    if (activities.length === 0) {
        const li = document.createElement('li');
        li.classList.add('empty-message');
        li.textContent = 'No upcoming activities. Plan one now!';
        upcomingList.appendChild(li);
        return;
    }

    // Sort all activities by date and time
    activities.sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA - dateB;
    });

    // Add all activities to the DOM
    activities.forEach(addActivityToDOM);
}

// -----------------------------
// Initialize on page load
// -----------------------------
window.addEventListener('DOMContentLoaded', loadUpcomingActivities);