// Calorie Tracker - US10
// Handles meal logging, daily totals, and history viewing

// Meal data structure
let meals = [];
let calorieGoal = 2000; // Default daily goal

// Load meals from localStorage on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Calorie Tracker Initialized');
    loadMeals();
    loadCalorieGoal();
    updateCalorieDisplay();
    renderTodayMeals();

    // Set up all event listeners
    setupCalorieEventListeners();
    setMaxDateForHistory();
});

// Load meals from localStorage
function loadMeals() {
    const savedMeals = localStorage.getItem('healthtrack_meals');
    if (savedMeals) {
        meals = JSON.parse(savedMeals);
    } else {
        // Sample data for demo
        meals = getSampleMeals();
    }
}

// Load calorie goal from localStorage
function loadCalorieGoal() {
    const savedGoal = localStorage.getItem('healthtrack_calorie_goal');
    if (savedGoal) {
        calorieGoal = parseInt(savedGoal);
        const currentGoal = document.getElementById('current-goal');
        if (currentGoal) currentGoal.textContent = calorieGoal;

        const customGoal = document.getElementById('custom-goal');
        if (customGoal) customGoal.value = calorieGoal;
    }
}

// Save calorie goal to localStorage
function saveCalorieGoal(goal) {
    calorieGoal = goal;
    localStorage.setItem('healthtrack_calorie_goal', goal);

    const currentGoal = document.getElementById('current-goal');
    if (currentGoal) currentGoal.textContent = goal;

    const customGoal = document.getElementById('custom-goal');
    if (customGoal) customGoal.value = goal;

    updateCalorieDisplay();

    // Update active preset button
    document.querySelectorAll('.preset-btn').forEach(btn => {
        if (parseInt(btn.dataset.goal) === goal) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    showNotification(`Daily goal updated to ${goal} kcal`, 'success');
}

// Sample meals for demo
function getSampleMeals() {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    return [
        {
            id: Date.now() - 100000,
            name: 'Oatmeal with Berries',
            type: 'breakfast',
            calories: 350,
            date: today,
            time: '08:30'
        },
        {
            id: Date.now() - 80000,
            name: 'Grilled Chicken Salad',
            type: 'lunch',
            calories: 450,
            date: today,
            time: '12:15'
        },
        {
            id: Date.now() - 60000,
            name: 'Salmon with Vegetables',
            type: 'dinner',
            calories: 550,
            date: yesterday,
            time: '19:00'
        },
        {
            id: Date.now() - 40000,
            name: 'Greek Yogurt',
            type: 'snack',
            calories: 150,
            date: yesterday,
            time: '15:30'
        }
    ];
}

// Setup ALL event listeners
function setupCalorieEventListeners() {
    console.log('Setting up calorie tracker event listeners');

    // MEAL FORM SUBMISSION
    const mealForm = document.getElementById('meal-form');
    if (mealForm) {
        mealForm.addEventListener('submit', handleMealSubmit);
        console.log('✅ Meal form listener added');
    } else {
        console.log('❌ Meal form not found');
    }

    // EDIT GOAL BUTTON
    const editGoalBtn = document.getElementById('edit-goal-btn');
    if (editGoalBtn) {
        editGoalBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Edit goal button clicked');
            showGoalEditor();
        });
        console.log('✅ Edit goal button listener added');
    } else {
        console.log('❌ Edit goal button not found');
    }

    // SAVE GOAL BUTTON
    const saveGoalBtn = document.getElementById('save-goal');
    if (saveGoalBtn) {
        saveGoalBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Save goal button clicked');
            saveCustomGoal();
        });
        console.log('✅ Save goal button listener added');
    } else {
        console.log('❌ Save goal button not found');
    }

    // CANCEL GOAL BUTTON
    const cancelGoalBtn = document.getElementById('cancel-goal');
    if (cancelGoalBtn) {
        cancelGoalBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Cancel goal button clicked');
            hideGoalEditor();
        });
        console.log('✅ Cancel goal button listener added');
    } else {
        console.log('❌ Cancel goal button not found');
    }

    // PRESET GOAL BUTTONS
    const presetBtns = document.querySelectorAll('.preset-btn');
    if (presetBtns.length > 0) {
        presetBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const goal = parseInt(this.dataset.goal);
                console.log('Preset goal clicked:', goal);
                saveCalorieGoal(goal);
                hideGoalEditor();
            });
        });
        console.log('✅ Preset goal listeners added');
    } else {
        console.log('❌ Preset buttons not found');
    }

    // TOGGLE HISTORY BUTTON
    const toggleHistory = document.getElementById('toggle-history');
    if (toggleHistory) {
        toggleHistory.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Toggle history clicked');
            toggleHistorySection();
        });
        console.log('✅ Toggle history listener added');
    } else {
        console.log('❌ Toggle history button not found');
    }

    // LOAD HISTORY BUTTON
    const loadHistory = document.getElementById('load-history');
    if (loadHistory) {
        loadHistory.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Load history clicked');
            loadHistoryForDate();
        });
        console.log('✅ Load history listener added');
    } else {
        console.log('❌ Load history button not found');
    }

    // HISTORY DATE INPUT
    const historyDate = document.getElementById('history-date');
    if (historyDate) {
        historyDate.addEventListener('change', function() {
            console.log('History date changed to:', this.value);
            loadHistoryForDate();
        });
        console.log('✅ History date listener added');
    }
}

// Show goal editor
function showGoalEditor() {
    console.log('Showing goal editor');
    const goalDisplay = document.getElementById('goal-display');
    const goalEditor = document.getElementById('goal-editor');

    if (goalDisplay && goalEditor) {
        goalDisplay.style.display = 'none';
        goalEditor.style.display = 'block';
    } else {
        console.log('❌ Goal elements not found');
    }
}

// Hide goal editor
function hideGoalEditor() {
    console.log('Hiding goal editor');
    const goalDisplay = document.getElementById('goal-display');
    const goalEditor = document.getElementById('goal-editor');

    if (goalDisplay && goalEditor) {
        goalEditor.style.display = 'none';
        goalDisplay.style.display = 'flex';
    } else {
        console.log('❌ Goal elements not found');
    }
}

// Save custom goal from input
function saveCustomGoal() {
    const customGoalInput = document.getElementById('custom-goal');
    if (!customGoalInput) {
        console.log('❌ Custom goal input not found');
        return;
    }

    const customGoal = parseInt(customGoalInput.value);
    console.log('Saving custom goal:', customGoal);

    if (customGoal >= 500 && customGoal <= 5000) {
        saveCalorieGoal(customGoal);
        hideGoalEditor();
    } else {
        alert('Please enter a goal between 500 and 5000 calories');
    }
}

// Handle meal form submission
function handleMealSubmit(e) {
    e.preventDefault();
    console.log('Meal form submitted');

    const mealName = document.getElementById('meal-name').value;
    const mealType = document.getElementById('meal-type').value;
    const mealCalories = parseInt(document.getElementById('meal-calories').value);

    if (!mealName || !mealType || !mealCalories) {
        alert('Please fill in all fields');
        return;
    }

    // Create new meal
    const newMeal = {
        id: Date.now(),
        name: mealName,
        type: mealType,
        calories: mealCalories,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    console.log('New meal created:', newMeal);

    // Add to meals array
    meals.push(newMeal);

    // Save to localStorage
    saveMeals();

    // Update UI
    updateCalorieDisplay();
    renderTodayMeals();

    // Reset form
    e.target.reset();

    // Show success notification
    showNotification(`✅ Added ${mealName} (${mealCalories} kcal)`, 'success');
}

// Save meals to localStorage
function saveMeals() {
    localStorage.setItem('healthtrack_meals', JSON.stringify(meals));
    console.log('Meals saved to localStorage');
}

// Update calorie display for today
function updateCalorieDisplay() {
    const today = new Date().toISOString().split('T')[0];
    const todayMeals = meals.filter(meal => meal.date === today);
    const totalCalories = todayMeals.reduce((sum, meal) => sum + meal.calories, 0);
    const remainingCalories = calorieGoal - totalCalories;
    const percentage = Math.min((totalCalories / calorieGoal) * 100, 100);

    const totalElement = document.getElementById('total-calories');
    const progressFill = document.getElementById('calorie-progress-fill');
    const remainingElement = document.getElementById('remaining-calories');
    const percentageElement = document.getElementById('percentage-text');

    if (totalElement) {
        totalElement.textContent = totalCalories;
    }

    if (progressFill) {
        progressFill.style.width = percentage + '%';

        // Change color based on percentage
        if (percentage < 50) {
            progressFill.style.background = '#36D399';
        } else if (percentage < 80) {
            progressFill.style.background = '#FFB347';
        } else {
            progressFill.style.background = '#FF6584';
        }
    }

    if (remainingElement) {
        remainingElement.textContent = `Remaining: ${remainingCalories} kcal`;
    }

    if (percentageElement) {
        percentageElement.textContent = Math.round(percentage) + '%';
    }
}

// Render today's meals
function renderTodayMeals() {
    const today = new Date().toISOString().split('T')[0];
    const todayMeals = meals.filter(meal => meal.date === today);

    // Sort by time (newest first)
    todayMeals.sort((a, b) => (a.time > b.time ? -1 : 1));

    const container = document.getElementById('today-meals-list');
    if (!container) return;

    if (todayMeals.length === 0) {
        container.innerHTML = '<p class="empty-message">No meals logged today. Add your first meal above!</p>';
        return;
    }

    let html = '';
    todayMeals.forEach(meal => {
        html += createMealItemHTML(meal);
    });

    container.innerHTML = html;

    // Add delete event listeners
    document.querySelectorAll('.delete-meal').forEach(btn => {
        btn.addEventListener('click', function() {
            const mealId = parseInt(this.dataset.id);
            deleteMeal(mealId);
        });
    });
}

// Create HTML for a meal item
function createMealItemHTML(meal) {
    const typeIcons = {
        breakfast: '☕',
        lunch: '🍱',
        dinner: '🍽️',
        snack: '🍎'
    };

    return `
        <div class="meal-item" data-id="${meal.id}">
            <div class="meal-info">
                <div class="meal-type-icon ${meal.type}">${typeIcons[meal.type] || '🍽️'}</div>
                <div class="meal-details">
                    <h4>${meal.name}</h4>
                    <p>${meal.time} • ${meal.type.charAt(0).toUpperCase() + meal.type.slice(1)}</p>
                </div>
            </div>
            <div class="meal-calories">${meal.calories} kcal</div>
            <button class="delete-meal" data-id="${meal.id}">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
}

// Delete a meal
function deleteMeal(mealId) {
    if (confirm('Delete this meal?')) {
        meals = meals.filter(meal => meal.id !== mealId);
        saveMeals();
        updateCalorieDisplay();
        renderTodayMeals();

        // If history is open, refresh it
        const historySection = document.getElementById('history-section');
        if (historySection && historySection.style.display === 'block') {
            loadHistoryForDate();
        }

        showNotification('Meal deleted', 'info');
    }
}

// Toggle history section
function toggleHistorySection() {
    const historySection = document.getElementById('history-section');
    const toggleBtn = document.getElementById('toggle-history');

    if (historySection.style.display === 'none' || historySection.style.display === '') {
        historySection.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-chevron-up"></i> Hide History';

        // Set today's date in history picker
        const today = new Date().toISOString().split('T')[0];
        const historyDate = document.getElementById('history-date');
        if (historyDate) {
            historyDate.value = today;
        }
        loadHistoryForDate();
    } else {
        historySection.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-history"></i> View Previous Days';
    }
}

// Set max date for history picker (cannot select future)
function setMaxDateForHistory() {
    const historyDate = document.getElementById('history-date');
    if (historyDate) {
        const today = new Date().toISOString().split('T')[0];
        historyDate.max = today;
        console.log('Max date set to:', today);
    }
}

// Load history for selected date
function loadHistoryForDate() {
    const selectedDate = document.getElementById('history-date').value;
    if (!selectedDate) return;

    console.log('Loading history for:', selectedDate);

    const mealsForDate = meals.filter(meal => meal.date === selectedDate);
    mealsForDate.sort((a, b) => (a.time > b.time ? -1 : 1));

    const container = document.getElementById('history-meals-list');
    const totalContainer = document.getElementById('history-total');

    if (mealsForDate.length === 0) {
        container.innerHTML = '<p class="empty-message">No meals logged for this date</p>';
        totalContainer.innerHTML = '';
        return;
    }

    let html = '';
    mealsForDate.forEach(meal => {
        html += createMealItemHTML(meal);
    });

    container.innerHTML = html;

    // Calculate total for the day
    const totalCalories = mealsForDate.reduce((sum, meal) => sum + meal.calories, 0);
    totalContainer.innerHTML = `<strong>Total: ${totalCalories} kcal</strong>`;

    // Add delete event listeners for history items
    container.querySelectorAll('.delete-meal').forEach(btn => {
        btn.addEventListener('click', function() {
            const mealId = parseInt(this.dataset.id);
            deleteMeal(mealId);
        });
    });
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