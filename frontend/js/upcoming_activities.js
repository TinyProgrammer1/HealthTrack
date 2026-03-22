// upcoming_activities.js - Now using shared logic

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
// Add section header to DOM
// -----------------------------
function addSectionHeader(sectionTitle) {
    const headerLi = document.createElement('li');
    headerLi.className = 'section-header';
    headerLi.setAttribute('data-section', sectionTitle);
    headerLi.innerHTML = `<strong>${sectionTitle}</strong>`;
    headerLi.style.cssText = `
        background: rgba(108, 99, 255, 0.1);
        margin: 10px 0 5px 0;
        padding: 8px 15px;
        border-radius: 20px;
        color: var(--primary);
        font-size: 0.9rem;
        list-style: none;
    `;
    upcomingList.appendChild(headerLi);
}

// -----------------------------
// Add activity to DOM
// -----------------------------
function addActivityToDOM(activity) {
    const li = document.createElement('li');
    li.classList.add('activity-item');

    // Generate the notes HTML block if a note exists
    const notesHTML = activity.notes 
        ? `<div style="font-size: 0.85em; color: gray; margin-top: 5px; font-style: italic;">
             <i class='bx bx-note'></i> "${activity.notes}"
           </div>` 
        : '';

    li.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas ${TimelineShared.getActivityIcon(activity.name)}" style="color: var(--primary); width: 20px;"></i>
            <div style="flex: 1;">
                <strong>${activity.name}</strong>
                <div style="font-size: 0.85rem; color: var(--gray);">
                    ${TimelineShared.formatActivityDisplay(activity)}
                </div>

                ${notesHTML}

            </div>
        </div>
    `;
    upcomingList.appendChild(li);
}

// -----------------------------
// Load and organize activities from storage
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

    // Use shared grouping function
    const grouped = TimelineShared.groupActivitiesByTimeline(activities);

    let hasActivities = false;

    // Display in order
    TimelineShared.TIMELINE_ORDER.forEach(section => {
        if (grouped[section] && grouped[section].length > 0) {
            hasActivities = true;
            addSectionHeader(section);
            grouped[section].forEach(activity => {
                addActivityToDOM(activity);
            });
        }
    });

    if (!hasActivities) {
        const li = document.createElement('li');
        li.classList.add('empty-message');
        li.textContent = 'No upcoming activities. Plan one now!';
        upcomingList.appendChild(li);
    }
}

// -----------------------------
// Initialize on page load
// -----------------------------
window.addEventListener('DOMContentLoaded', loadUpcomingActivities);

// -----------------------------
// Listen for storage changes
// -----------------------------
window.addEventListener('storage', (e) => {
    if (e.key && e.key.includes('healthtrack_activities')) {
        loadUpcomingActivities();
    }
});