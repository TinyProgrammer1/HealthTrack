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
// Save activity log data to storage
// -----------------------------
function saveCaloriesData(data) {
    const key = getUserStorageKey('healthtrack_activity_calories');
    localStorage.setItem(key, JSON.stringify(data));
}

// -----------------------------
// POST completed activity to backend
// -----------------------------
// Returns the backend-assigned DB id (or null on failure)
async function postActivityLog(activity, calories, steps, duration) {
    if (!currentUser) return null;
    try {
        const res = await fetch('http://localhost:8080/activity-log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: currentUser.username,
                activityName: activity.name,
                date: activity.date,
                duration: duration != null ? duration : (activity.duration || 0),
                caloriesBurned: calories || 0,
                steps: steps || 0,
                notes: activity.notes || ''
            })
        });
        if (res.ok) {
            const json = await res.json();
            return json.id || null;
        }
    } catch (e) {
        console.warn('Could not save activity log to backend:', e);
    }
    return null;
}

async function deleteActivityLog(dbId) {
    if (!dbId) return;
    try {
        await fetch(`http://localhost:8080/activity-log?id=${dbId}`, { method: 'DELETE' });
    } catch (e) {
        console.warn('Could not delete activity log from backend:', e);
    }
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
// Show activity check-in modal (calories + steps + duration)
// -----------------------------
function showCalorieModal(activity, onSave) {
    // Remove any existing modal
    const existing = document.getElementById('calorie-checkin-modal');
    if (existing) existing.remove();

    const duration = activity.duration || 0;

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
                    <label>Calories burned</label>
                    <div class="calorie-input-row">
                        <input type="number" id="calorie-modal-input" placeholder="e.g. 250" min="0" max="9999" />
                        <span class="calorie-unit">kcal</span>
                    </div>

                    <label style="margin-top: 14px; display: block;">Steps walked</label>
                    <div class="calorie-input-row">
                        <input type="number" id="steps-modal-input" placeholder="e.g. 3000" min="0" max="99999" />
                        <span class="calorie-unit">steps</span>
                    </div>

                    <label style="margin-top: 14px; display: block;">Duration</label>
                    <div class="calorie-input-row">
                        <input type="number" id="duration-modal-input" value="${duration}" min="0" max="999" />
                        <span class="calorie-unit">min</span>
                    </div>

                    <p class="calorie-hint">Leave any field blank to record 0.</p>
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

    setTimeout(() => {
        document.getElementById('calorie-modal-input').focus();
    }, 100);

    // Save handler
    document.getElementById('calorie-modal-save').addEventListener('click', () => {
        const calVal  = document.getElementById('calorie-modal-input').value;
        const stepVal = document.getElementById('steps-modal-input').value;
        const durVal  = document.getElementById('duration-modal-input').value;
        modal.remove();
        onSave({
            calories: calVal  !== '' ? parseInt(calVal)  : 0,
            steps:    stepVal !== '' ? parseInt(stepVal) : 0,
            duration: durVal  !== '' ? parseInt(durVal)  : duration
        });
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
    const savedData = caloriesData[String(activity.id)];

    const notesHTML = activity.notes ? `
        <div style="font-size: 0.85em; color: gray; margin-top: 5px; font-style: italic;">
            <i class='bx bx-note'></i> "${activity.notes}"
        </div>` : '';

    const caloriesHTML = isChecked && savedData ? `
        <div class="activity-calories-badge">
            <i class="fas fa-fire"></i> ${savedData.calories || 0} kcal
            &nbsp;·&nbsp;<i class="fas fa-shoe-prints"></i> ${savedData.steps || 0} steps
            &nbsp;·&nbsp;<i class="fas fa-clock"></i> ${savedData.duration || 0} min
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
                showCalorieModal(activity, async (result) => {
                    // Save checked state
                    const ids = getCheckedActivities();
                    if (!ids.includes(String(activity.id))) {
                        ids.push(String(activity.id));
                    }
                    saveCheckedActivities(ids);

                    // Save metrics to localStorage
                    const logData = result || { calories: 0, steps: 0, duration: activity.duration || 0 };
                    const data = getCaloriesData();
                    data[String(activity.id)] = logData;
                    saveCaloriesData(data);

                    // Update weekly stats immediately from localStorage
                    if (window.loadWeeklyPerformance) {
                        window.loadWeeklyPerformance();
                    }

                    // Fire-and-forget backend log (for persistence)
                    postActivityLog(activity, logData.calories, logData.steps, logData.duration);

                    loadUpcomingActivities();
                });
            } else {
                // Uncheck — remove from checked list and log data, refresh stats
                let ids = getCheckedActivities();
                ids = ids.filter(id => id !== String(activity.id));
                saveCheckedActivities(ids);

                const data = getCaloriesData();
                delete data[String(activity.id)];
                saveCaloriesData(data);

                if (window.loadWeeklyPerformance) {
                    window.loadWeeklyPerformance();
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