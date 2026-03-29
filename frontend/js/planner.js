// planner.js

let currentUser = null;
let activities = [];

// -----------------------------
// Load current user
// -----------------------------
function loadCurrentUser() {
    const storedUser =
        localStorage.getItem('healthtrack_user') ||
        sessionStorage.getItem('healthtrack_user');

    if (storedUser) {
        currentUser = JSON.parse(storedUser);
    }
}

function getUserStorageKey(baseKey) {
    if (!currentUser) return baseKey;
    return `${baseKey}_${currentUser.username}`;
}

// -----------------------------
// Cleanup: auto-complete past activities + delete completed > 7 days
// -----------------------------
function cleanupActivities(storageKey) {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return;

    const now = new Date();
    const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

    let acts = JSON.parse(stored);

    acts.forEach(activity => {
        const activityDate = new Date(`${activity.date}T${activity.time}`);
        if (activityDate < now && !activity.completedAt) {
            activity.completedAt = now.toISOString();
        }
    });

    acts = acts.filter(activity => {
        if (!activity.completedAt) return true;
        const completedDate = new Date(activity.completedAt);
        return (now - completedDate) < ONE_WEEK;
    });

    localStorage.setItem(storageKey, JSON.stringify(acts));
    activities = acts;
}

// -----------------------------
// Page load
// -----------------------------
window.addEventListener('DOMContentLoaded', () => {

    loadCurrentUser();
    if (!currentUser) return;

    const storageKey = getUserStorageKey('healthtrack_activities');

    const stored = localStorage.getItem(storageKey);
    if (stored) {
        activities = JSON.parse(stored);
    }

    cleanupActivities(storageKey);

    // Tell UI file to render
    if (window.renderPlannerUI) {
        window.renderPlannerUI(activities);
    }
});

// -----------------------------
// Form handling
// -----------------------------
const plannerForm = document.getElementById('planner-form');

if (plannerForm) {
    plannerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!currentUser) return;

        const name = document.getElementById('activity-name').value.trim();
        const date = document.getElementById('activity-date').value;
        const time = document.getElementById('activity-time').value;
        const duration = parseInt(
            document.getElementById('activity-duration').value
        );
        const notes = document.getElementById('activity-notes')
            ? document.getElementById('activity-notes').value.trim()
            : "";

        if (!name || !date || !time || isNaN(duration)) return;

        const activity = {
            id: Date.now(),
            name,
            date,
            time,
            duration,
            notes,
            completedAt: null
        };

        activities.push(activity);

        const storageKey = getUserStorageKey('healthtrack_activities');
        localStorage.setItem(storageKey, JSON.stringify(activities));

        window.dispatchEvent(new CustomEvent('activitiesUpdated', {
            detail: { activities }
        }));

        location.reload();
    });
}