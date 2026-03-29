// upcoming_activities.js - With checklist + calorie check-in feature

let currentUser = null;

function loadCurrentUser() {
    const storedUser = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
    }
}

function getUserStorageKey(baseKey) {
    if (!currentUser) return baseKey;
    return `${baseKey}_${currentUser.username}`;
}

const upcomingList = document.getElementById('upcoming-activities-list');

function clearUpcomingList() {
    upcomingList.innerHTML = '';
}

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
// Check if activity date/time has passed
// -----------------------------
function isActivityPast(activity) {
    const now = new Date();
    const activityDate = new Date(`${activity.date}T${activity.time}`);
    return activityDate < now;
}

// -----------------------------
// Get calories data from storage
// -----------------------------
function getCaloriesData() {
    const key = getUserStorageKey('healthtrack_activity_calories');
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : {};
}

// -----------------------------
// Save calories data to storage
// -----------------------------
function saveCaloriesData(data) {
    const key = getUserStorageKey('healthtrack_activity_calories');
    localStorage.setItem(key, JSON.stringify(data));
}

// -----------------------------
// Get checked activities from storage
// -----------------------------
function getCheckedActivities() {
    const key = getUserStorageKey('healthtrack_checked_activities');
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
}

// -----------------------------
// Save checked activities to storage
// -----------------------------
function saveCheckedActivities(ids) {
    const key = getUserStorageKey('healthtrack_checked_activities');
    localStorage.setItem(key, JSON.stringify(ids));
}

// -----------------------------
// Show calorie prompt modal
// -----------------------------
function showCalorieModal(activity, onSave) {
    // Remove any existing modal
    const existing = document.getElementById('calorie-checkin-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'calorie-checkin-modal';
    modal.innerHTML = `
        <div class="calorie-modal-overlay">
            <div class="calorie-modal-card">
                <div class="calorie-modal-header">
                    <div class="calorie-modal-icon">
                        <i class="fas ${TimelineShared.getActivityIcon(activity.name)}"></i>
                    </div>
                    <div>
                        <h3>Great work! 🎉</h3>
                        <p>${activity.name} completed</p>
                    </div>
                </div>
                <div class="calorie-modal-body">
                    <label>How many calories did you burn?</label>
                    <div class="calorie-input-row">
                        <input type="number" id="calorie-modal-input" placeholder="e.g. 250" min="0" max="9999" />
                        <span class="calorie-unit">kcal</span>
                    </div>
                    <p class="calorie-hint">Don't know? Leave blank and we'll skip it.</p>
                </div>
                <div class="calorie-modal-actions">
                    <button class="calorie-modal-skip" id="calorie-modal-skip">Skip</button>
                    <button class="calorie-modal-save" id="calorie-modal-save">
                        <i class="fas fa-check"></i> Save
                    </button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // Focus input
    setTimeout(() => {
        document.getElementById('calorie-modal-input').focus();
    }, 100);

    // Save handler
    document.getElementById('calorie-modal-save').addEventListener('click', () => {
        const val = document.getElementById('calorie-modal-input').value;
        const calories = val !== '' ? parseInt(val) : null;
        modal.remove();
        onSave(calories);
    });

    // Skip handler
    document.getElementById('calorie-modal-skip').addEventListener('click', () => {
        modal.remove();
        onSave(null);
    });

    // Close on overlay click
    modal.querySelector('.calorie-modal-overlay').addEventListener('click', (e) => {
        if (e.target === modal.querySelector('.calorie-modal-overlay')) {
            modal.remove();
            onSave(null);
        }
    });

    // Enter key to save
    document.getElementById('calorie-modal-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('calorie-modal-save').click();
        }
    });
}

// -----------------------------
// Add activity to DOM with checkbox for past activities
// -----------------------------
function addActivityToDOM(activity, checkedIds, caloriesData) {
    const li = document.createElement('li');
    li.classList.add('activity-item');

    const isPast = isActivityPast(activity);
    const isChecked = checkedIds.includes(String(activity.id));
    const savedCalories = caloriesData[String(activity.id)];

    const notesHTML = activity.notes ? `
        <div style="font-size: 0.85em; color: gray; margin-top: 5px; font-style: italic;">
            <i class='bx bx-note'></i> "${activity.notes}"
        </div>` : '';

    const caloriesHTML = isChecked && savedCalories != null ? `
        <div class="activity-calories-badge">
            <i class="fas fa-fire"></i> ${savedCalories} kcal burned
        </div>` : '';

    const checkboxHTML = isPast ? `
        <div class="activity-checkbox-wrap">
            <input type="checkbox" class="activity-checkbox" data-id="${activity.id}" ${isChecked ? 'checked' : ''} title="${isChecked ? 'Mark as incomplete' : 'Mark as complete'}" />
        </div>` : `
        <div class="activity-checkbox-wrap">
            <div class="activity-checkbox-placeholder" title="Available once activity time has passed"></div>
        </div>`;

    li.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;" class="${isChecked ? 'activity-done' : ''}">
            ${checkboxHTML}
            <i class="fas ${TimelineShared.getActivityIcon(activity.name)}" style="color: var(--primary); width: 20px; ${isChecked ? 'opacity:0.5' : ''}"></i>
            <div style="flex: 1;">
                <strong style="${isChecked ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${activity.name}</strong>
                <div style="font-size: 0.85rem; color: var(--gray);">
                    ${TimelineShared.formatActivityDisplay(activity)}
                </div>
                ${notesHTML}
                ${caloriesHTML}
            </div>
        </div>
    `;

    // Attach checkbox listener
    if (isPast) {
        const checkbox = li.querySelector('.activity-checkbox');
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                // Show calorie modal
                showCalorieModal(activity, (calories) => {
                    // Save checked state
                    const ids = getCheckedActivities();
                    if (!ids.includes(String(activity.id))) {
                        ids.push(String(activity.id));
                    }
                    saveCheckedActivities(ids);

                    // Save calories if provided
                    if (calories !== null) {
                        const data = getCaloriesData();
                        data[String(activity.id)] = calories;
                        data[`${activity.id}_date`] = activity.date;
                        saveCaloriesData(data);
                    }

                    // Refresh weekly performance chart
                    if (window.updateWeeklyCaloriesChart) {
                        window.updateWeeklyCaloriesChart();
                    }

                    loadUpcomingActivities();
                });
            } else {
                // Uncheck — remove from checked list and calories
                let ids = getCheckedActivities();
                ids = ids.filter(id => id !== String(activity.id));
                saveCheckedActivities(ids);
                const data = getCaloriesData();
                delete data[String(activity.id)];
                delete data[`${activity.id}_date`];
                saveCaloriesData(data);

                if (window.updateWeeklyCaloriesChart) {
                    window.updateWeeklyCaloriesChart();
                }
                loadUpcomingActivities();
            }
        });
    }

    upcomingList.appendChild(li);
}

// -----------------------------
// Cleanup: auto-complete past activities + delete completed > 7 days
// (mirrors planner.js logic so it runs on homepage too)
// -----------------------------
function cleanupActivities(storageKey) {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return;
    const now = new Date();
    const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

    let activities = JSON.parse(stored);
    activities = activities.filter(activity => {
        const activityDate = new Date(`${activity.date}T${activity.time}`);
        return (now - activityDate) < ONE_WEEK;
    });

    localStorage.setItem(storageKey, JSON.stringify(activities));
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

    // Run cleanup every time homepage loads
    cleanupActivities(storageKey);

    const stored = localStorage.getItem(storageKey);
    let activities = stored ? JSON.parse(stored) : [];
    const checkedIds = getCheckedActivities();
    const caloriesData = getCaloriesData();

    clearUpcomingList();

    if (activities.length === 0) {
        const li = document.createElement('li');
        li.classList.add('empty-message');
        li.textContent = 'No upcoming activities. Plan one now!';
        upcomingList.appendChild(li);
        return;
    }

    const grouped = TimelineShared.groupActivitiesByTimeline(activities);
    let hasActivities = false;

    TimelineShared.TIMELINE_ORDER.forEach(section => {
        if (grouped[section] && grouped[section].length > 0) {
            hasActivities = true;
            addSectionHeader(section);
            grouped[section].forEach(activity => {
                addActivityToDOM(activity, checkedIds, caloriesData);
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

window.addEventListener('DOMContentLoaded', loadUpcomingActivities);

window.addEventListener('storage', (e) => {
    if (e.key && e.key.includes('healthtrack_activities')) {
        loadUpcomingActivities();
    }
});