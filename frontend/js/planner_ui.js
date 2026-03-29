// planner_ui.js - Now using shared logic with enhanced styling and delete functionality

function renderPlannerUI(activities) {
    const container = document.getElementById('planner-items');
    if (!container) return;

    container.innerHTML = "";

    // Use shared grouping function
    const grouped = TimelineShared.groupActivitiesByTimeline(activities);

    // Create sections in order
    TimelineShared.TIMELINE_ORDER.forEach(timeline => {
        if (grouped[timeline] && grouped[timeline].length > 0) {
            const section = createSection(timeline);
            const ul = section.querySelector('ul');

            grouped[timeline].forEach(activity => {
                addActivityToPlannerList(ul, activity);
            });

            container.appendChild(section);
        }
    });

    // If no activities at all
    if (container.children.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-planner-message';
        emptyMessage.innerHTML = `
            <i class="bx bx-calendar-check" style="font-size: 3rem; color: var(--gray);"></i>
            <p>No activities planned yet. Add your first activity above!</p>
        `;
        container.appendChild(emptyMessage);
    }
}

// -----------------------------
// Section builder with enhanced styling
// -----------------------------
function createSection(title) {
    const wrapper = document.createElement("div");
    wrapper.classList.add("planner-section");

    // Get icon based on section title
    const sectionIcon = getSectionIcon(title);

    const header = document.createElement("div");
    header.classList.add("planner-section-header");

    const h3 = document.createElement("h3");
    h3.innerHTML = `<i class='bx ${sectionIcon}'></i> ${title}`;

    const badge = document.createElement("span");
    badge.classList.add("section-badge");

    header.appendChild(h3);

    if (title === 'Completed') {
        const note = document.createElement("span");
        note.classList.add("section-note");
        header.appendChild(note);
    }

    const ul = document.createElement("ul");
    ul.classList.add("planner-list");

    wrapper.appendChild(header);
    wrapper.appendChild(ul);

    return wrapper;
}

// -----------------------------
// Get icon for section
// -----------------------------
function getSectionIcon(section) {
    const icons = {
        'Today': 'bx-sun',
        'This Week': 'bx-calendar-week',
        'Next Week': 'bx-calendar',
        'Later': 'bx-calendar-alt',
        'Completed': 'bx-check-circle'
    };
    return icons[section] || 'bx-calendar-check';
}

// -----------------------------
// Get gradient color based on section
// -----------------------------
function getSectionGradient(section) {
    const gradients = {
        'Today': 'linear-gradient(135deg, #FFB347 0%, #FF8E53 100%)',
        'This Week': 'linear-gradient(135deg, #36D399 0%, #2DB87F 100%)',
        'Next Week': 'linear-gradient(135deg, #4A90E2 0%, #6C8CE6 100%)',
        'Later': 'linear-gradient(135deg, #A0A3BD 0%, #8A8CA8 100%)',
        'Completed': 'linear-gradient(135deg, #6C63FF 0%, #8A84FF 100%)'
    };
    return gradients[section] || 'linear-gradient(135deg, var(--primary), var(--secondary))';
}

// -----------------------------
// Delete activity function
// -----------------------------
function deleteActivity(activityId) {
    // Get current user
    const storedUser = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    if (!storedUser) return;

    const currentUser = JSON.parse(storedUser);
    const storageKey = `healthtrack_activities_${currentUser.username}`;

    // Get activities from storage
    const stored = localStorage.getItem(storageKey);
    let activities = stored ? JSON.parse(stored) : [];

    // Filter out the deleted activity
    activities = activities.filter(activity => activity.id !== activityId);

    // Save back to storage
    localStorage.setItem(storageKey, JSON.stringify(activities));

    // Dispatch event to notify other pages
    window.dispatchEvent(new CustomEvent('activitiesUpdated', {
        detail: { activities }
    }));

    // Reload the UI
    if (window.renderPlannerUI) {
        window.renderPlannerUI(activities);
    }
}

// -----------------------------
// Activity element for planner with enhanced styling and delete button
// -----------------------------
function addActivityToPlannerList(list, activity) {
    const li = document.createElement("li");
    li.classList.add("planner-item");

    // Get icon using shared function
    const iconClass = TimelineShared.getActivityIcon(activity.name);

    // Format date nicely
    const formattedDate = formatDate(activity.date);

    // Determine if activity is urgent (today or overdue)
    const isUrgent = isActivityUrgent(activity);

    if (isUrgent) {
        li.classList.add("urgent");
    }

    // If a note exists, build a new line for it. Otherwise, leave it blank.
    const notesHTML = activity.notes 
        ? `<div class="activity-notes-display" style="font-size: 0.9em; color: gray; margin-top: 8px; font-style: italic;">
             <i class='bx bx-note'></i> "${activity.notes}"
           </div>` 
        : '';

    li.innerHTML = `
        <div class="activity-content">
            <div class="activity-icon">
                <i class="fas ${iconClass}"></i>
            </div>
            <div class="activity-details">
                <div class="activity-name">
                    <strong>${activity.name}</strong>
                    ${isUrgent ? '<span class="urgent-badge"><i class="bx bx-time"></i> Today</span>' : ''}
                </div>
                <div class="activity-meta">
                    <span class="meta-item">
                        <i class='bx bx-calendar'></i> ${formattedDate}
                    </span>
                    <span class="meta-item">
                        <i class='bx bx-time'></i> ${activity.time}
                    </span>
                    <span class="meta-item">
                        <i class='bx bx-stopwatch'></i> ${activity.duration} min
                    </span>
                </div>

                ${notesHTML}

            </div>
            <button class="delete-activity-btn" data-id="${activity.id}" title="Delete activity">
                <i class="bx bx-trash"></i>
            </button>
        </div>
    `;

    // Add delete event listener
    const deleteBtn = li.querySelector('.delete-activity-btn');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent any parent event handlers
        if (confirm('Are you sure you want to delete this activity?')) {
            deleteActivity(activity.id);
        }
    });

    list.appendChild(li);
}

// -----------------------------
// Helper function to format date nicely
// FIXED: parse date parts manually to avoid UTC offset shifting the day back
// -----------------------------
function formatDate(dateString) {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day); // local time, not UTC
    return date.toLocaleDateString('en-US', options);
}

// -----------------------------
// Check if activity is urgent (today or overdue)
// -----------------------------
function isActivityUrgent(activity) {
    if (activity.completedAt) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activityDate = new Date(activity.date);
    activityDate.setHours(0, 0, 0, 0);

    return activityDate <= today;
}