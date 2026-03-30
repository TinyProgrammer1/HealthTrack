// Duplicate load protection
if (typeof window.calorieTrackerLoaded !== 'undefined') {
    console.log('calorie_tracker.js already loaded, skipping');
} else {
    window.calorieTrackerLoaded = true;

    // Meal data structure
    let meals = [];
    let calorieGoal = 2000; // Default daily goal
    let currentUser = null;
    const API_BASE = 'http://localhost:8080';

    document.addEventListener('DOMContentLoaded', function() {
        console.log('Calorie Tracker Initialized');

        const userData = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
        if (userData) {
            currentUser = JSON.parse(userData);
            console.log('Current user:', currentUser.username);

            // Load meals from database FIRST
            loadMealsFromDatabase().then(() => {
                // Then load calorie goal and update display
                loadCalorieGoal();
                updateCalorieDisplay();
                renderTodayMeals();
            });
        } else {
            console.log('No user logged in');
            if (window.location.pathname.includes('index.html')) {
                window.location.href = 'login.html';
            }
            return;
        }

        setupCalorieEventListeners();
        setMaxDateForHistory();
    });

    // Get user-specific storage key (still used for calorie goal)
    function getUserStorageKey(baseKey) {
        if (!currentUser) return baseKey;
        return `${baseKey}_${currentUser.username}`;
    }

    // Load meals from database
    async function loadMealsFromDatabase() {
        if (!currentUser) {
            meals = [];
            return;
        }

        try {
            console.log('Fetching meals from database for user:', currentUser.username);

            const response = await fetch(`${API_BASE}/foods?username=${currentUser.username}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch meals');
            }

            const foods = await response.json(); // Parse JSON automatically!
            console.log('Foods from database:', foods);

            meals = foods.map(food => ({
                id: food.id,
                name: food.name,
                type: food.category || 'meal',
                calories: food.calories,
                date: food.date,
                time: food.time || '12:00' // Default time if not stored
            }));

            console.log(`Loaded ${meals.length} meals for user ${currentUser.username}`);

            updateCalorieDisplay();
            renderTodayMeals();

        } catch (error) {
            console.error('Error loading meals from database:', error);
            showNotification('Failed to load meals from database', 'error');
            meals = [];
        }
    }

    // Load calorie goal from localStorage (user-specific)
    function loadCalorieGoal() {
        if (!currentUser) return;

        const storageKey = getUserStorageKey('healthtrack_calorie_goal');
        const savedGoal = localStorage.getItem(storageKey);

        if (savedGoal) {
            calorieGoal = parseInt(savedGoal);
            console.log(`Loaded calorie goal ${calorieGoal} for user ${currentUser.username}`);
        } else {
            calorieGoal = 2000; // Default for new users
            console.log(`No calorie goal found for user ${currentUser.username}, using default 2000`);
        }

        const currentGoal = document.getElementById('current-goal');
        if (currentGoal) currentGoal.textContent = calorieGoal;

        const customGoal = document.getElementById('custom-goal');
        if (customGoal) customGoal.value = calorieGoal;
    }

    // Save calorie goal to localStorage (user-specific)
    function saveCalorieGoal(goal) {
        if (!currentUser) {
            alert('Please log in to save your calorie goal');
            return;
        }

        calorieGoal = goal;
        const storageKey = getUserStorageKey('healthtrack_calorie_goal');
        localStorage.setItem(storageKey, goal);
        console.log(`Saved calorie goal ${goal} for user ${currentUser.username}`);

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

    // Save meal to database
    async function saveMealToDatabase(meal) {
        if (!currentUser) return false;

        try {
            console.log('Saving meal to database:', meal);

            // Format data as x-www-form-urlencoded
            const formData = new URLSearchParams();
            formData.append('username', currentUser.username);
            formData.append('name', meal.name);
            formData.append('category', meal.type || 'general');
            formData.append('calories', meal.calories);
            formData.append('servings', 1); // Default to 1 serving
            formData.append('servingSize', 100); // Default serving size
            formData.append('servingUnit', 'g'); // Default unit
            formData.append('date', meal.date);

            const response = await fetch(`${API_BASE}/foods`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData.toString()
            });

            if (!response.ok) {
                throw new Error('Failed to save meal to database');
            }

            const responseText = await response.text();
            console.log('Save response:', responseText);

            return true;

        } catch (error) {
            console.error('Error saving meal to database:', error);
            showNotification('Failed to save meal to database', 'error');
            return false;
        }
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
    async function handleMealSubmit(e) {
        e.preventDefault();
        console.log('Meal form submitted');

        if (!currentUser) {
            alert('Please log in to log meals');
            return;
        }

        const mealName = document.getElementById('meal-name').value;
        const mealType = document.getElementById('meal-type').value;
        const mealCalories = parseInt(document.getElementById('meal-calories').value);

        if (!mealName || !mealType || !mealCalories) {
            alert('Please fill in all fields');
            return;
        }

        // Create new meal with user ID
        const newMeal = {
            id: Date.now(),
            name: mealName,
            type: mealType,
            calories: mealCalories,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            userId: currentUser.username
        };

        console.log('New meal created:', newMeal);

        // Save to database
        const saved = await saveMealToDatabase(newMeal);

        if (saved) {
            // Add to meals array
            meals.push(newMeal);

            // Update UI
            updateCalorieDisplay();
            renderTodayMeals();

            // Reset form
            e.target.reset();

            // Show success notification
            showNotification(`✅ Added ${mealName} (${mealCalories} kcal)`, 'success');
        }
    }

    // Update calorie display - NOW SHOWS ALL MEALS TOTAL
    function updateCalorieDisplay() {
        // Calculate total from ALL meals
        const totalCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);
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
            if (remainingCalories < 0) {
                remainingElement.textContent = `Over by: ${Math.abs(remainingCalories)} kcal`;
                remainingElement.style.color = '#FF6584';
            } else {
                remainingElement.textContent = `Remaining: ${remainingCalories} kcal`;
                remainingElement.style.color = '#A0A3BD';
            }
        }

        if (percentageElement) {
            percentageElement.textContent = Math.round(percentage) + '%';

            if (percentage > 100) {
                percentageElement.style.color = '#FF6584';
            } else {
                percentageElement.style.color = '#6C63FF';
            }
        }
    }

    // Render meals - NOW SHOWS ALL MEALS, NOT JUST TODAY'S
    function renderTodayMeals() {
        // Show all meals, not just today's
        const mealsToShow = [...meals]; // Create a copy

        // Sort by date (newest first) and then by time
        mealsToShow.sort((a, b) => {
            if (a.date > b.date) return -1;
            if (a.date < b.date) return 1;
            return (a.time > b.time ? -1 : 1);
        });

        const container = document.getElementById('today-meals-list');
        if (!container) return;

        if (mealsToShow.length === 0) {
            container.innerHTML = '<p class="empty-message">No meals logged. Add your first meal above!</p>';
            return;
        }

        let html = '';
        mealsToShow.forEach(meal => {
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
            lunch: '🥗',
            dinner: '🍽️',
            snack: '🍎'
        };

        // Format date nicely
        const displayDate = meal.date ? new Date(meal.date).toLocaleDateString() : '';

        return `
            <div class="meal-item" data-id="${meal.id}">
                <div class="meal-info">
                    <div class="meal-type-icon ${meal.type}">${typeIcons[meal.type] || '🍽️'}</div>
                    <div class="meal-details">
                        <h4>${meal.name}</h4>
                        <p>${displayDate} • ${meal.time} • ${meal.type.charAt(0).toUpperCase() + meal.type.slice(1)}</p>
                    </div>
                </div>
                <div class="meal-calories">${meal.calories} kcal</div>
                <button class="delete-meal" data-id="${meal.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }

    // Delete a meal (you'll need to implement backend delete)
    async function deleteMeal(mealId) {
        if (!currentUser) return;

        if (confirm('Delete this meal?')) {
            console.log("Trying to delete mealId:", mealId);

            try {
                const response = await fetch(`${API_BASE}/foods/${mealId}`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete meal');
                }

                console.log("Before delete:", meals);

                const id = Number(mealId);
                meals = meals.filter(meal => meal.id !== id);

                console.log("After delete:", meals);

                updateCalorieDisplay();
                renderTodayMeals();

                // refresh history if open
                const historySection = document.getElementById('history-section');
                if (historySection && historySection.style.display === 'block') {
                    loadHistoryForDate();
                }

                showNotification('Meal deleted successfully', 'success');

            } catch (error) {
                console.error(error);
                showNotification('Failed to delete meal', 'error');
            }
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
}