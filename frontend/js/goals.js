if (typeof window.goalsJsLoaded !== 'undefined') {
    console.log('goals.js already loaded, skipping');
    // Exit silently
} else {
    window.goalsJsLoaded = true;

let goals = [];
let totalPoints = 0;
let currentUser = null;

// Load goals from localStorage
document.addEventListener('DOMContentLoaded', function() {
    console.log('Goals Tracker Initialized');

    // Get current user from localStorage
    const userData = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    if (userData) {
        currentUser = JSON.parse(userData);
        console.log('Current user:', currentUser.username);
    } else {
        console.log('No user logged in');
        // Redirect to login if on dashboard
        if (window.location.pathname.includes('index.html')) {
            window.location.href = 'login.html';
        }
        return;
    }

    loadGoals();
    loadPoints();
    setupGoalsEventListeners();
    renderGoals();
    updatePoints();
});

// Get user-specific storage key
function getUserStorageKey(baseKey) {
    if (!currentUser) return baseKey;
    return `${baseKey}_${currentUser.username}`;
}

// Load goals from localStorage (user-specific)
async function loadGoals() {
    if (!currentUser) {
        goals = [];
        return;
    }

    try {
        // Ask the Java server for the user's goals
        const response = await fetch(`http://localhost:8080/goals?username=${currentUser.username}`);
        
        if (response.ok) {
            goals = await response.json();
            console.log(`Loaded ${goals.length} goals from Java database for ${currentUser.username}`);
            
            // Mirror it to local storage so the Chrome Extension can still read it!
            saveGoals(); 
            renderGoals();
        }
    } catch (error) {
        console.error("Server offline, falling back to local storage:", error);
        
        // Fallback: If Java is turned off, the app still works using local memory
        const storageKey = getUserStorageKey('healthtrack_goals');
        const savedGoals = localStorage.getItem(storageKey);
        if (savedGoals) {
            goals = JSON.parse(savedGoals);
            renderGoals();
        }
    }
}

// Load points from localStorage (user-specific)
function loadPoints() {
    if (!currentUser) return;

    const storageKey = getUserStorageKey('healthtrack_points');
    const savedPoints = localStorage.getItem(storageKey);

    if (savedPoints) {
        totalPoints = parseInt(savedPoints);
        console.log(`Loaded ${totalPoints} points for user ${currentUser.username}`);
    } else {
        totalPoints = 0; // Start with 0 points for new user
        console.log(`No points found for user ${currentUser.username}, starting at 0`);
    }
}

// Save goals to localStorage (user-specific)
function saveGoals() {
    if (!currentUser) return;

    const storageKey = getUserStorageKey('healthtrack_goals');
    localStorage.setItem(storageKey, JSON.stringify(goals));
    console.log(`Goals saved for user ${currentUser.username}`);
}

// Update total points display and save (user-specific)
function updatePoints() {
    const pointsElement = document.getElementById('total-points');
    if (pointsElement) {
        pointsElement.textContent = totalPoints;
    }

    // Save points to localStorage (user-specific)
    if (currentUser) {
        const storageKey = getUserStorageKey('healthtrack_points');
        localStorage.setItem(storageKey, totalPoints);
    }
}

// Setup ALL event listeners
function setupGoalsEventListeners() {
    console.log('Setting up goals event listeners');

    // Goal form submission
    const goalForm = document.getElementById('goal-form');
    if (goalForm) {
        goalForm.addEventListener('submit', handleAddGoal);
        console.log('✅ Goal form listener added');
    } else {
        console.log('❌ Goal form not found');
    }

    // Goal type buttons (Daily/Weekly)
    const dailyBtn = document.getElementById('daily-goal-btn');
    const weeklyBtn = document.getElementById('weekly-goal-btn');

    if (dailyBtn) {
        dailyBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Daily goals button clicked');
            showDailyGoals();
        });
        console.log('✅ Daily goals button listener added');
    } else {
        console.log('❌ Daily goals button not found');
    }

    if (weeklyBtn) {
        weeklyBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Weekly goals button clicked');
            showWeeklyGoals();
        });
        console.log('✅ Weekly goals button listener added');
    } else {
        console.log('❌ Weekly goals button not found');
    }

    // Refresh challenges button
    const refreshBtn = document.getElementById('refresh-challenges');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Refresh challenges clicked');
            refreshChallenges();
        });
        console.log('✅ Refresh challenges listener added');
    } else {
        console.log('❌ Refresh challenges button not found');
    }

    // Challenge complete buttons (initial setup)
    setupChallengeButtons();
}

// Setup challenge buttons
function setupChallengeButtons() {
    document.querySelectorAll('.complete-challenge-btn').forEach(btn => {
        // Remove existing listeners to avoid duplicates
        btn.removeEventListener('click', handleChallengeClick);
        btn.addEventListener('click', handleChallengeClick);
    });
    console.log('✅ Challenge buttons listeners added');
}

// Handle challenge click
function handleChallengeClick(e) {
    e.preventDefault();
    const challengeItem = this.closest('.challenge-item');
    const pointsText = challengeItem.querySelector('.challenge-points').textContent;
    const points = parseInt(pointsText.replace('+', ''));
    completeChallenge(challengeItem, points);
}

// Show daily goals section
function showDailyGoals() {
    console.log('Showing daily goals');
    const dailyBtn = document.getElementById('daily-goal-btn');
    const weeklyBtn = document.getElementById('weekly-goal-btn');
    const dailySection = document.getElementById('daily-goals-section');
    const weeklySection = document.getElementById('weekly-goals-section');

    if (dailyBtn && weeklyBtn && dailySection && weeklySection) {
        dailyBtn.classList.add('active');
        weeklyBtn.classList.remove('active');
        dailySection.style.display = 'block';
        weeklySection.style.display = 'none';
    }
}

// Show weekly goals section
function showWeeklyGoals() {
    console.log('Showing weekly goals');
    const dailyBtn = document.getElementById('daily-goal-btn');
    const weeklyBtn = document.getElementById('weekly-goal-btn');
    const dailySection = document.getElementById('daily-goals-section');
    const weeklySection = document.getElementById('weekly-goals-section');

    if (dailyBtn && weeklyBtn && dailySection && weeklySection) {
        weeklyBtn.classList.add('active');
        dailyBtn.classList.remove('active');
        weeklySection.style.display = 'block';
        dailySection.style.display = 'none';
    }
}

// Handle adding a new goal
async function handleAddGoal(e) {
    e.preventDefault();  // This prevents page refresh
    console.log('Add goal form submitted');

    if (!currentUser) {
        alert('Please log in to add goals');
        return;
    }

    const goalInput = document.getElementById('goal-input');
    if (!goalInput) {
        console.log('❌ Goal input not found');
        return;
    }

    const goalText = goalInput.value.trim();
    if (!goalText) {
        alert('Please enter a goal');
        return;
    }

    // Determine if it's daily or weekly based on active tab
    const isDaily = document.getElementById('daily-goal-btn').classList.contains('active');
    const goalType = isDaily ? 'daily' : 'weekly';
    const dateStr = new Date().toISOString().split('T')[0];

    const payload = {
        username: currentUser.username,
        text: goalText,
        type: goalType,
        date: dateStr
    };

    try {
        // Send to Java DB
        await fetch('http://localhost:8080/goals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        // Reload goals from server to get the official Java DB IDs
        await loadGoals();
        
        goalInput.value = '';
        showNotification(`✅ Added ${goalType} goal: ${goalText}`, 'success');
        
    } catch (error) {
        console.error('Failed to save goal to Java:', error);
        showNotification('Error saving goal to server.', 'error');
    }
}

// Save goals to localStorage (user-specific) - already updated above

// Render all goals
function renderGoals() {
    console.log('Rendering goals');
    const today = new Date().toISOString().split('T')[0];

    // Filter daily goals (created today)
    const dailyGoals = goals.filter(goal =>
        goal.type === 'daily' && goal.date === today
    );

    // Filter weekly goals
    const weeklyGoals = goals.filter(goal =>
        goal.type === 'weekly'
    );

    renderDailyGoals(dailyGoals);
    renderWeeklyGoals(weeklyGoals);
}

// Render daily goals
function renderDailyGoals(dailyGoals) {
    const container = document.getElementById('daily-goals-list');
    if (!container) return;

    if (dailyGoals.length === 0) {
        container.innerHTML = '<p class="empty-message">No daily goals yet. Add one above!</p>';
        return;
    }

    let html = '';
    dailyGoals.forEach(goal => {
        html += createGoalHTML(goal);
    });

    container.innerHTML = html;

    // Add event listeners to checkboxes and delete buttons
    setupGoalItemListeners(container);
}

// Render weekly goals
function renderWeeklyGoals(weeklyGoals) {
    const container = document.getElementById('weekly-goals-list');
    if (!container) return;

    if (weeklyGoals.length === 0) {
        container.innerHTML = '<p class="empty-message">No weekly goals yet. Add one above!</p>';
        return;
    }

    let html = '';
    weeklyGoals.forEach(goal => {
        html += createGoalHTML(goal);
    });

    container.innerHTML = html;

    // Add event listeners to checkboxes and delete buttons
    setupGoalItemListeners(container);
}

// Setup listeners for goal items (checkboxes and delete buttons)
function setupGoalItemListeners(container) {
    // Checkbox listeners
    container.querySelectorAll('.goal-checkbox').forEach(checkbox => {
        checkbox.removeEventListener('click', handleCheckboxClick);
        checkbox.addEventListener('click', handleCheckboxClick);
    });

    // Delete button listeners
    container.querySelectorAll('.delete-goal').forEach(btn => {
        btn.removeEventListener('click', handleDeleteClick);
        btn.addEventListener('click', handleDeleteClick);
    });
}

// Handle checkbox click
function handleCheckboxClick(e) {
    e.preventDefault();
    const goalId = parseInt(this.dataset.id);
    console.log('Checkbox clicked for goal:', goalId);
    toggleGoalComplete(goalId);
}

// Handle delete click
function handleDeleteClick(e) {
    e.preventDefault();
    const goalId = parseInt(this.dataset.id);
    console.log('Delete clicked for goal:', goalId);
    deleteGoal(goalId);
}

// Create HTML for a goal item
function createGoalHTML(goal) {
    const completedClass = goal.completed ? 'checked' : '';
    const textClass = goal.completed ? 'goal-text completed' : 'goal-text';

    return `
        <div class="goal-item" data-id="${goal.id}">
            <div class="goal-checkbox ${completedClass}" data-id="${goal.id}">
                ${goal.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <span class="${textClass}">${goal.text}</span>
            <span class="goal-type-badge">${goal.type === 'daily' ? 'Today' : 'Weekly'}</span>
            <button class="delete-goal" data-id="${goal.id}">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
}

// Toggle goal completion
async function toggleGoalComplete(goalId) {
    const goal = goals.find(g => g.id === goalId);
    if (goal) {
        goal.completed = !goal.completed;
        saveGoals();
        renderGoals();

        try {
            // Tell Java server to update DB in the background
            await fetch('http://localhost:8080/goals', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: goalId })
            });

            if (goal.completed) {
                totalPoints += 25; 
                updatePoints();
                showNotification(`🎉 Goal completed! +25 points`, 'success');
            }
        } catch (error) {
            console.error("Failed to update goal on server:", error);
            // Revert UI if the server completely fails
            goal.completed = !goal.completed; 
            saveGoals();
            renderGoals();
        }
    }
}

// Delete a goal
async function deleteGoal(goalId) {
    if (confirm('Delete this goal?')) {
        goals = goals.filter(goal => goal.id !== goalId);
        saveGoals();
        renderGoals();

        try {
            // Tell Java server to delete it permanently
            await fetch(`http://localhost:8080/goals?id=${goalId}`, {
                method: 'DELETE'
            });
            showNotification('Goal deleted', 'info');
        } catch (error) {
            console.error("Failed to delete goal on server:", error);
            // Reload from server to restore accurate state if deletion failed
            await loadGoals(); 
        }
    }
}

// Complete a challenge
function completeChallenge(challengeItem, points) {
    if (confirm('Complete this challenge?')) {
        challengeItem.style.opacity = '0.5';
        const completeBtn = challengeItem.querySelector('.complete-challenge-btn');
        if (completeBtn) {
            completeBtn.disabled = true;
        }

        totalPoints += points;
        updatePoints();

        showNotification(`🎉 Challenge complete! +${points} points`, 'success');

        // Remove after animation
        setTimeout(() => {
            challengeItem.remove();
        }, 1000);
    }
}

// Refresh challenges (reset them)
function refreshChallenges() {
    console.log('Refreshing challenges');

    // Reset challenges to original state
    const challengesList = document.getElementById('challenges-list');
    if (!challengesList) return;

    challengesList.innerHTML = `
        <li class="challenge-item">
            <i class="fas fa-glass-water"></i>
            <span>Drink 2L of water</span>
            <span class="challenge-points">+50 pts</span>
            <button class="complete-challenge-btn"><i class="fas fa-check"></i></button>
        </li>
        <li class="challenge-item">
            <i class="fas fa-dumbbell"></i>
            <span>Complete 30-min cardio</span>
            <span class="challenge-points">+100 pts</span>
            <button class="complete-challenge-btn"><i class="fas fa-check"></i></button>
        </li>
        <li class="challenge-item">
            <i class="fas fa-apple-alt"></i>
            <span>Log all meals today</span>
            <span class="challenge-points">+75 pts</span>
            <button class="complete-challenge-btn"><i class="fas fa-check"></i></button>
        </li>
    `;

    // Re-attach event listeners
    setupChallengeButtons();

    showNotification('✨ New challenges loaded!', 'info');
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        ${message}
    `;

    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
// Make functions available globally for debugging
    window.showDailyGoals = showDailyGoals;
    window.showWeeklyGoals = showWeeklyGoals;}