// planner.js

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
// Grab elements
// -----------------------------
const plannerForm = document.getElementById('planner-form');
const plannerItems = document.getElementById('planner-items');

let activities = [];

// -----------------------------
// Load data when page loads
// -----------------------------
window.addEventListener('DOMContentLoaded', () => {
    loadCurrentUser();

    if (!currentUser) {
        console.log("No logged-in user found.");
        return;
    }

    const storageKey = getUserStorageKey('healthtrack_activities');

    const stored = localStorage.getItem(storageKey);
    if (stored) {
        activities = JSON.parse(stored);
        activities.forEach(activity => addActivityToDOM(activity));
    }
});

// -----------------------------
// Handle form submit
// -----------------------------
plannerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!currentUser) return;

    const name = document.getElementById('activity-name').value.trim();
    const date = document.getElementById('activity-date').value;
    const time = document.getElementById('activity-time').value;
    const durationInput = document.getElementById('activity-duration');
    const duration = parseInt(durationInput.value);

    // Validate duration
    if (isNaN(duration) || duration <= 0) {
        showInputError(durationInput, 'Please enter a positive number for duration.');
        return;
    } else {
        clearInputError(durationInput);
    }

    const activity = {
        id: Date.now(),
        name,
        date,
        time,
        duration
    };

    activities.push(activity);

    const storageKey = getUserStorageKey('healthtrack_activities');
    localStorage.setItem(storageKey, JSON.stringify(activities));

    addActivityToDOM(activity);

    plannerForm.reset();
});

// -----------------------------
// Show input error
// -----------------------------
function showInputError(inputEl, message) {
    let errorEl = inputEl.nextElementSibling;
    if (!errorEl || !errorEl.classList.contains('error-message')) {
        errorEl = document.createElement('span');
        errorEl.classList.add('error-message');
        inputEl.parentNode.appendChild(errorEl);
    }
    errorEl.textContent = message;
    inputEl.classList.add('input-error');
}

// Clear input error
function clearInputError(inputEl) {
    let errorEl = inputEl.nextElementSibling;
    if (errorEl && errorEl.classList.contains('error-message')) {
        errorEl.remove();
    }
    inputEl.classList.remove('input-error');
}

// -----------------------------
// Add activity to DOM
// -----------------------------
function addActivityToDOM(activity) {
    const li = document.createElement('li');
    li.classList.add('planner-item');

    li.innerHTML = `
        <div class="planner-item-info">
            <span class="activity-name">${activity.name}</span>
            <span>${activity.date} • ${activity.time} • ${activity.duration} min</span>
        </div>
        <button class="delete-btn">Delete</button>
    `;

    // Delete functionality
    li.querySelector('.delete-btn').addEventListener('click', () => {
        activities = activities.filter(a => a.id !== activity.id);

        const storageKey = getUserStorageKey('healthtrack_activities');
        localStorage.setItem(storageKey, JSON.stringify(activities));

        li.remove();
    });

    plannerItems.appendChild(li);
}