// DOM Elements
let stepsCount, activeMins, caloriesBurned, refreshBtn, activityForm, bmiForm, bmiResult, logsTable;

// Initialize dashboard with user data
document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    stepsCount = document.getElementById('steps-count');
    activeMins = document.getElementById('active-mins');
    caloriesBurned = document.getElementById('calories-burned');
    refreshBtn = document.getElementById('refresh-summary');
    activityForm = document.getElementById('activity-form');
    bmiForm = document.getElementById('bmi-form');
    bmiResult = document.getElementById('bmi-result');
    logsTable = document.getElementById('logs-table');

    // Check if user is logged in
    const currentUser = getCurrentUser();
    if (!currentUser && window.location.pathname.includes('index.html')) {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
        return;
    }

    // Update UI with user data
    updateUserInfo();
    updateDashboard();
    updateRecentLogs();
    setupEventListeners();
});

// Update user information in dashboard
function updateUserInfo() {
    const currentUser = getCurrentUser();
    if (currentUser && document.getElementById('username')) {
        document.getElementById('username').textContent = currentUser.username;

        // Add user role/badge if demo
        if (currentUser.isDemo) {
            const userInfo = document.querySelector('.user-info');
            if (userInfo) {
                const demoBadge = document.createElement('span');
                demoBadge.className = 'demo-badge';
                demoBadge.textContent = 'Demo User';
                demoBadge.style.marginLeft = '10px';
                demoBadge.style.padding = '2px 8px';
                demoBadge.style.background = '#6c5ce7';
                demoBadge.style.color = 'white';
                demoBadge.style.borderRadius = '10px';
                demoBadge.style.fontSize = '0.8rem';
                userInfo.insertBefore(demoBadge, document.getElementById('logout-btn'));
            }
        }
    }
}
async function updateDashboard() {
    const summary = await fetchSummaries();

    document.getElementById('steps-count').textContent =
        summary.steps;

    document.getElementById('active-mins').textContent =
        summary.durationMinutes;

    document.getElementById('calories-burned').textContent =
        summary.caloriesBurned;

    console.log("dashboard Refreshed")

    // Update progress bars
    updateProgress('steps',  summary.steps, 10000);
    updateProgress('active',  summary.durationMinutes, 300);
    updateProgress('calories', summary.caloriesBurned, 3500);

}
function updateProgress(type, value, goal) {
    const percentage = Math.min((value / goal) * 100, 100);

    let elementId = '';
    if (type === 'steps') elementId = 'steps-progress';
    if (type === 'active') elementId = 'active-progress';
    if (type === 'calories') elementId = 'calories-progress';

    const bar = document.getElementById(elementId);
    if (bar) {
        bar.style.width = percentage + '%';
    }
}

// Refresh summary button
if (refreshBtn) {
    refreshBtn.addEventListener('click', updateDashboard);
}

// Enhanced activity logging
if (activityForm) {
    activityForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        currentUser = document.getElementById('username').textContent
        const activity = {
            user: currentUser.username,
            activity: document.getElementById('activity-name').value,
            duration: parseInt(document.getElementById('activity-duration').value),
            calories: 65*( parseInt(document.getElementById('activity-duration').value)/60),
            type: 'general' ,// Default type
            date: document.getElementById('activity-date').value
        };

        // Show loading state
        const submitBtn = activityForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        submitBtn.disabled = true;

        try {
            const result = await logActivity(activity);


            if (result.success) {
                // Show success message
                submitBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
                submitBtn.style.background = '#00b894';

                setTimeout(() => {
                    activityForm.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                    submitBtn.style.background = '';

                    // Show notification
                    showNotification('Activity logged successfully!', 'success');
                }, 1000);

                updateRecentLogs();
                updateDashboard(); // Refresh summary with new data

            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            console.error('Error logging activity:', error);

            submitBtn.innerHTML = '<i class="fas fa-times"></i> Error';
            submitBtn.style.background = '#d63031';

            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
                showNotification(error.message, 'error');
            }, 1500);
        }
    });
}

// Enhanced BMI calculator with backend saving
if (bmiForm) {
    bmiForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const height = parseFloat(document.getElementById('height').value);
        const weight = parseFloat(document.getElementById('weight').value);

        if (height && weight) {
            // Calculate BMI
            const bmi = calculateBMI(height, weight);
            let category = '';
            let categoryColor = '#00b894';

            if (bmi < 18.5) {
                category = 'Underweight';
                categoryColor = '#4A90E2';
            } else if (bmi < 25) {
                category = 'Normal';
                categoryColor = '#00b894';
            } else if (bmi < 30) {
                category = 'Overweight';
                categoryColor = '#FFB347';
            } else {
                category = 'Obese';
                categoryColor = '#d63031';
            }

            // Display result
            if (bmiResult) {
                bmiResult.innerHTML = `<strong>BMI: ${bmi}</strong> – ${category}`;
                bmiResult.style.color = categoryColor;
            }

            // Save measurements to backend
            try {
                const result = await saveUserMeasurements(height, weight);
                if (result.success) {
                    showNotification('Measurements saved successfully!', 'success');
                }
            } catch (error) {
                console.error('Error saving measurements:', error);
            }
        }
    });
}

// Enhanced recent logs table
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
                <td><button class="delete-btn" onclick="deleteActivity('${log.activity}', '${log.date}')">Delete</button></td>
            `;
            logsTable.appendChild(row);
        });

        // Add message if no activities
        if (logs.length === 0) {
            logsTable.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 20px; color: #636e72;">
                        No activities logged yet. Start by logging your first activity above!
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error('Error updating recent logs:', error);
    }
}

// Add challenge button
const addChallengeBtn = document.getElementById('add-challenge');
if (addChallengeBtn) {
    addChallengeBtn.addEventListener('click', () => {
        const challenge = prompt('Enter a new daily challenge:');
        if (challenge) {
            const list = document.getElementById('reminders-list');
            if (list) {
                const li = document.createElement('li');
                li.innerHTML = `<i class="fas fa-bullseye"></i> ${challenge}`;
                list.appendChild(li);
            }
        }
    });
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
    `;

    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 25px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.15);
                display: flex;
                align-items: center;
                gap: 12px;
                transform: translateX(400px);
                transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                z-index: 1000;
                border-left: 4px solid #0984e3;
            }
            .notification.show {
                transform: translateX(0);
            }
            .notification-success {
                border-left-color: #00b894;
            }
            .notification-error {
                border-left-color: #d63031;
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Setup event listeners
function setupEventListeners() {
    // Add any additional event listeners here
}

// Export for global use
window.deleteActivity = function(activityName, date) {
    if (confirm(`Are you sure you want to delete "${activityName}" from ${date}?`)) {
        showNotification(`Deleted: ${activityName}`, 'success');
        // Note: You would need to implement backend deletion here
        updateRecentLogs();
    }
};