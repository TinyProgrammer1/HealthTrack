// DOM Elements
let stepsCount, activeMins, caloriesBurned, refreshBtn, activityForm, bmiForm, bmiResult, logsTable;

// -----------------------------
// 🔥 NEW: Get local weekly calories from planner
// -----------------------------
function getLocalWeeklyCalories() {
    const userData = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    if (!userData) return 0;

    const user = JSON.parse(userData);
    const key = `healthtrack_activity_calories_${user.username}`;
    const stored = localStorage.getItem(key);
    if (!stored) return 0;

    const data = JSON.parse(stored);
    const now = new Date();
    const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

    let total = 0;

    Object.keys(data).forEach(k => {
        if (!k.endsWith('_date')) return;

        const id = k.replace('_date', '');
        const date = new Date(data[k]);

        if ((now - date) <= ONE_WEEK) {
            total += data[id] || 0;
        }
    });

    return total;
}

// Initialize dashboard with user data
document.addEventListener('DOMContentLoaded', () => {
    stepsCount = document.getElementById('steps-count');
    activeMins = document.getElementById('active-mins');
    caloriesBurned = document.getElementById('calories-burned');
    refreshBtn = document.getElementById('refresh-summary');
    activityForm = document.getElementById('activity-form');
    bmiForm = document.getElementById('bmi-form');
    bmiResult = document.getElementById('bmi-result');
    logsTable = document.getElementById('logs-table');

    const currentUser = getCurrentUser();
    if (!currentUser && window.location.pathname.includes('index.html')) {
        window.location.href = 'login.html';
        return;
    }

    updateUserInfo();
    loadSummary();
    updateRecentLogs();
    setupEventListeners();
});

// Update user info
function updateUserInfo() {
    const currentUser = getCurrentUser();
    if (currentUser && document.getElementById('username')) {
        document.getElementById('username').textContent = currentUser.username;
    }
}

// -----------------------------
// 🔥 UPDATED SUMMARY LOGIC
// -----------------------------
async function loadSummary() {
    try {
        const summary = await fetchActivitySummary();

        if (stepsCount) stepsCount.textContent = summary.steps.toLocaleString();
        if (activeMins) activeMins.textContent = summary.activeMinutes;

        // 🔥 KEY FIX HERE
        const localCalories = getLocalWeeklyCalories();
        const totalCalories = summary.caloriesBurned + localCalories;

        if (caloriesBurned) {
            caloriesBurned.textContent = totalCalories;
        }

    } catch (error) {
        console.error('Error loading summary:', error);
    }
}

// Refresh button
if (refreshBtn) {
    refreshBtn.addEventListener('click', loadSummary);
}

// Activity logging
if (activityForm) {
    activityForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const activity = {
            activity: document.getElementById('activity-name').value,
            duration: parseInt(document.getElementById('activity-duration').value),
            calories: parseInt(document.getElementById('activity-calories').value),
            type: 'general'
        };

        try {
            const result = await logActivity(activity);

            if (result.success) {
                activityForm.reset();
                updateRecentLogs();
                loadSummary();
            }

        } catch (error) {
            console.error(error);
        }
    });
}

// BMI
if (bmiForm) {
    bmiForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const height = parseFloat(document.getElementById('height').value);
        const weight = parseFloat(document.getElementById('weight').value);

        if (height && weight) {
            const bmi = calculateBMI(height, weight);
            let category = '';

            if (bmi < 18.5) category = 'Underweight';
            else if (bmi < 25) category = 'Normal';
            else if (bmi < 30) category = 'Overweight';
            else category = 'Obese';

            if (bmiResult) {
                bmiResult.innerHTML = `<strong>BMI: ${bmi}</strong> – ${category}`;
            }

            try {
                await saveUserMeasurements(height, weight);
            } catch (error) {
                console.error(error);
            }
        }
    });
}

// Recent logs
async function updateRecentLogs() {
    if (!logsTable) return;

    try {
        const logs = await getRecentLogs();
        logsTable.innerHTML = '';

        logs.forEach(log => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${log.activity}</td>
                <td>${log.duration}</td>
                <td>${log.calories}</td>
                <td>${log.date}</td>
            `;
            logsTable.appendChild(row);
        });

    } catch (error) {
        console.error(error);
    }
}

// -----------------------------
// 🔥 AUTO UPDATE WHEN CALORIES CHANGE
// -----------------------------
window.addEventListener('storage', (e) => {
    if (e.key && e.key.includes('healthtrack_activity_calories')) {
        loadSummary();
    }
});

// Setup listeners
function setupEventListeners() {}