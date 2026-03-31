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

    const sectionIcon = getSectionIcon(title);

    const header = document.createElement("div");
    header.classList.add("planner-section-header");

    const h3 = document.createElement("h3");
    h3.innerHTML = `<i class='bx ${sectionIcon}'></i> ${title}`;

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
// Delete activity function
// -----------------------------
function deleteActivity(activityId) {
    const storedUser = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    if (!storedUser) return;

    const currentUser = JSON.parse(storedUser);
    const storageKey = `healthtrack_activities_${currentUser.username}`;

    const stored = localStorage.getItem(storageKey);
    let activities = stored ? JSON.parse(stored) : [];

    activities = activities.filter(activity => activity.id !== activityId);

    localStorage.setItem(storageKey, JSON.stringify(activities));

    window.dispatchEvent(new CustomEvent('activitiesUpdated', {
        detail: { activities }
    }));

    if (window.renderPlannerUI) {
        window.renderPlannerUI(activities);
    }
}

// -----------------------------
// Activity element
// -----------------------------
function addActivityToPlannerList(list, activity) {
    const li = document.createElement("li");
    li.classList.add("planner-item");

    const iconClass = TimelineShared.getActivityIcon(activity.name);
    const formattedDate = formatDate(activity.date);

    const isToday = isActivityToday(activity);

    if (isToday) {
        li.classList.add("urgent");
    }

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
                    ${isToday ? '<span class="urgent-badge"><i class="bx bx-time"></i> Today</span>' : ''}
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

    const deleteBtn = li.querySelector('.delete-activity-btn');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this activity?')) {
            deleteActivity(activity.id);
        }
    });

    list.appendChild(li);
}

// -----------------------------
// Format date 
// -----------------------------
function formatDate(dateString) {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', options);
}

// -----------------------------
// Check if activity is TODAY (no timezone bugs)
// -----------------------------
function isActivityToday(activity) {
    if (activity.completedAt) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [year, month, day] = activity.date.split('-').map(Number);
    const activityDate = new Date(year, month - 1, day);

    return activityDate.getTime() === today.getTime();
}