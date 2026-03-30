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
            // Get local date
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const localDate = `${year}-${month}-${day}`;

            console.log('Fetching meals for user:', currentUser.username);
            console.log('Date filter:', localDate);

            const url = `${API_BASE}/foods?username=${currentUser.username}&date=${localDate}`;
            console.log('Fetching from URL:', url);

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch meals');
            }

            const foods = await response.json();
            console.log('Foods from database for date', localDate, ':', foods);

            // ✅ NEW: Load saved times from localStorage
            const savedTimes = JSON.parse(localStorage.getItem(`meal_times_${currentUser.username}`) || '{}');

            meals = foods.map(food => {
                const mealKey = `${food.name}_${food.date}`;
                const savedTime = savedTimes[mealKey];

                return {
                    id: food.id,
                    name: food.name,
                    type: food.category || 'meal',
                    calories: food.calories,
                    date: food.date,
                    time: savedTime || '12:00'  // Use saved time if exists, otherwise default
                };
            });

            console.log(`Loaded ${meals.length} meals for user ${currentUser.username} on ${localDate}`);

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
    // Save meal to database
    async function saveMealToDatabase(meal) {
        if (!currentUser) return false;

        try {
            console.log('Saving meal to database:', meal);
            console.log('Using date:', meal.date);  // Should show local date

            // Format data as x-www-form-urlencoded
            const formData = new URLSearchParams();
            formData.append('username', currentUser.username);
            formData.append('name', meal.name);
            formData.append('category', meal.type || 'general');
            formData.append('calories', meal.calories);
            formData.append('servings', 1);
            formData.append('servingSize', 100);
            formData.append('servingUnit', 'g');
            formData.append('date', meal.date);  // Use the local date from meal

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
    // Handle meal form submission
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

        // FIX: Get local date and time
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const localDate = `${year}-${month}-${day}`;
        const localTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        console.log('Local date:', localDate);
        console.log('Local time:', localTime);

        // Create new meal with user ID
        const newMeal = {
            name: mealName,
            type: mealType,
            calories: mealCalories,
            date: localDate,
            time: localTime,
            userId: currentUser.username
        };

        const saved = await saveMealToDatabase(newMeal);

        if (saved) {
            // ✅ NEW: Save the time in localStorage for this meal
            const savedTimes = JSON.parse(localStorage.getItem(`meal_times_${currentUser.username}`) || '{}');
            const mealKey = `${mealName}_${localDate}`;
            savedTimes[mealKey] = localTime;
            localStorage.setItem(`meal_times_${currentUser.username}`, JSON.stringify(savedTimes));

            // RE-FETCH FROM DATABASE
            await loadMealsFromDatabase();

            // Reset form
            e.target.reset();

            showNotification(`✅ Added ${mealName} (${mealCalories} kcal) at ${localTime}`, 'success');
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
    // Create HTML for a meal item
    function createMealItemHTML(meal) {
        const typeIcons = {
            breakfast: '☕',
            lunch: '🥗',
            dinner: '🍽️',
            snack: '🍎',
            dessert: '🍨',
            drink: '🍹'
        };

        // Format date nicely - parse the date string
        let displayDate = meal.date;
        if (meal.date) {
            // If date is in YYYY-MM-DD format, convert to readable format
            const [year, month, day] = meal.date.split('-');
            displayDate = `${month}/${day}/${year}`;
        }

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

    async function deleteMeal(mealId) {
        if (!currentUser) return;

        if (confirm('Delete this meal?')) {
            console.log("Trying to delete mealId:", mealId);

            try {
                const response = await fetch(`${API_BASE}/foods/${mealId}`, {
                    method: 'DELETE',
                    // could convert to json later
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
    // Toggle history section
    function toggleHistorySection() {
        const historySection = document.getElementById('history-section');
        const toggleBtn = document.getElementById('toggle-history');

        if (historySection.style.display === 'none' || historySection.style.display === '') {
            historySection.style.display = 'block';
            toggleBtn.innerHTML = '<i class="fas fa-chevron-up"></i> Hide History';

            // Set yesterday's date in history picker
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(today.getDate() - 1);

            const year = yesterday.getFullYear();
            const month = String(yesterday.getMonth() + 1).padStart(2, '0');
            const day = String(yesterday.getDate()).padStart(2, '0');
            const yesterdayDate = `${year}-${month}-${day}`;

            const historyDate = document.getElementById('history-date');
            if (historyDate) {
                historyDate.value = yesterdayDate;
            }

            // Load history for yesterday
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
    async function loadHistoryForDate() {
        const selectedDate = document.getElementById('history-date').value;
        if (!selectedDate) return;

        console.log('Loading history for:', selectedDate);

        if (!currentUser) {
            console.log('No user logged in');
            return;
        }

        try {
            const url = `${API_BASE}/foods?username=${currentUser.username}&date=${selectedDate}`;
            console.log('Fetching from URL:', url);

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch meals for date');
            }

            const foods = await response.json();
            console.log('Foods for date', selectedDate, ':', foods);

            // ✅ NEW: Load saved times from localStorage
            const savedTimes = JSON.parse(localStorage.getItem(`meal_times_${currentUser.username}`) || '{}');

            const mealsForDate = foods.map(food => {
                const mealKey = `${food.name}_${food.date}`;
                const savedTime = savedTimes[mealKey];

                return {
                    id: food.id,
                    name: food.name,
                    type: food.category || 'meal',
                    calories: food.calories,
                    date: food.date,
                    time: savedTime || '12:00'
                };
            });

            // Sort by time (newest first)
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

            const totalCalories = mealsForDate.reduce((sum, meal) => sum + meal.calories, 0);
            totalContainer.innerHTML = `<strong>Total: ${totalCalories} kcal</strong>`;

            container.querySelectorAll('.delete-meal').forEach(btn => {
                btn.addEventListener('click', function() {
                    const mealId = parseInt(this.dataset.id);
                    deleteMeal(mealId);
                });
            });

        } catch (error) {
            console.error('Error loading history:', error);
            showNotification('Failed to load history', 'error');
            const container = document.getElementById('history-meals-list');
            const totalContainer = document.getElementById('history-total');
            if (container) container.innerHTML = '<p class="empty-message">Error loading history</p>';
            if (totalContainer) totalContainer.innerHTML = '';
        }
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