document.addEventListener('DOMContentLoaded', () => {
	// --- UI ELEMENT SELECTORS ---
	const mainView = document.getElementById('main-view');
	const settingsView = document.getElementById('settings-view');
	const toggleViewBtn = document.getElementById('toggle-view-btn');
	const saveBtn = document.getElementById('save-btn');
	const dashboardBtn = document.getElementById('open-dashboard');

	// --- VIEW SWITCHER LOGIC ---
	let isSettingsOpen = false;

	toggleViewBtn.addEventListener('click', () => {
		isSettingsOpen = !isSettingsOpen;
		if (isSettingsOpen) {
			mainView.style.display = 'none';
			settingsView.style.display = 'block';
			toggleViewBtn.innerHTML = '⬅️ Back';
			loadSettings();
		} else {
			settingsView.style.display = 'none';
			mainView.style.display = 'block';
			toggleViewBtn.innerHTML = '⚙️ Settings';
		}
	});

	// --- OPTIONS DRAWER & TOGGLE LOGIC ---
	const setupSettingItem = (checkboxId, drawerId, triggerId, timeId) => {
		const checkbox = document.getElementById(checkboxId);
		const drawer = document.getElementById(drawerId);
		const trigger = document.getElementById(triggerId);
		const timeInput = document.getElementById(timeId);

		// Open/Close drawer when toggle is flipped
		checkbox.addEventListener('change', () => {
			if (checkbox.checked) {
				drawer.classList.add('open');
			} else {
				drawer.classList.remove('open');
			}
		});

		// Show/Hide time input based on dropdown selection
		trigger.addEventListener('change', () => {
			timeInput.style.display = trigger.value === 'scheduled' ? 'block' : 'none';
		});
	};

	// Initialize the interactive parts of the settings menu
	setupSettingItem('calorie-reminders', 'calorie-options', 'calorie-trigger', 'calorie-time');
	setupSettingItem('challenge-reminders', 'challenge-options', 'challenge-trigger', 'challenge-time');

	// --- LOAD PREFERENCES FROM STORAGE ---
	function loadSettings() {
		chrome.storage.sync.get({
			calorieReminders: true,
			calorieTrigger: "onOpen",
			calorieTime: "12:00",
			challengeReminders: true,
			challengeTrigger: "onOpen",
			challengeTime: "09:00",
			quietStart: "22:00",
			quietEnd: "08:00",
			snooze: 15
		}, (items) => {
			// Set Calorie Settings
			document.getElementById('calorie-reminders').checked = items.calorieReminders;
			document.getElementById('calorie-trigger').value = items.calorieTrigger;
			document.getElementById('calorie-time').value = items.calorieTime;
			if (items.calorieReminders) document.getElementById('calorie-options').classList.add('open');
			document.getElementById('calorie-time').style.display = items.calorieTrigger === 'scheduled' ? 'block' : 'none';

			// Set Workout Settings
			document.getElementById('challenge-reminders').checked = items.challengeReminders;
			document.getElementById('challenge-trigger').value = items.challengeTrigger;
			document.getElementById('challenge-time').value = items.challengeTime;
			if (items.challengeReminders) document.getElementById('challenge-options').classList.add('open');
			document.getElementById('challenge-time').style.display = items.challengeTrigger === 'scheduled' ? 'block' : 'none';

			// General Settings
			document.getElementById('quiet-start').value = items.quietStart;
			document.getElementById('quiet-end').value = items.quietEnd;
			document.getElementById('snooze').value = items.snooze;
		});
	}

	// --- SAVE PREFERENCES ---
	saveBtn.addEventListener('click', () => {
		const settings = {
			calorieReminders: document.getElementById('calorie-reminders').checked,
			calorieTrigger: document.getElementById('calorie-trigger').value,
			calorieTime: document.getElementById('calorie-time').value,
			challengeReminders: document.getElementById('challenge-reminders').checked,
			challengeTrigger: document.getElementById('challenge-trigger').value,
			challengeTime: document.getElementById('challenge-time').value,
			quietStart: document.getElementById('quiet-start').value,
			quietEnd: document.getElementById('quiet-end').value,
			snooze: parseInt(document.getElementById('snooze').value, 10)
		};

		chrome.storage.sync.set(settings, () => {
			const status = document.getElementById('status');
			status.textContent = 'Settings Saved!';

			// Notify background script to reschedule alarms
			chrome.runtime.sendMessage({ action: "settingsUpdated" });

			setTimeout(() => { status.textContent = ''; }, 2000);
		});
	});

	// --- NAVIGATION ---
	dashboardBtn.addEventListener('click', () => {
		chrome.tabs.create({ url: ENV.DASHBOARD_URL });
	});

	loadGoalsIntoPopup();
});

async function loadGoalsIntoPopup() {
    // 1. Check if the extension knows who is logged in (from our sync earlier!)
    chrome.storage.local.get(['currentUser'], async (data) => {
        const listContainer = document.getElementById('popup-goals-list');
        
        if (!data.currentUser || !data.currentUser.user) {
            listContainer.innerHTML = '<li style="text-align: center; color: gray; padding: 10px;">Please log in on the dashboard first.</li>';
            return;
        }

        const username = data.currentUser.user ? data.currentUser.user.username : data.currentUser.username;
        let goalsToDisplay = data.currentUser.goals || [];

        
        try {
            // Using the backend URL (make sure ENV.BACKEND_URL is accessible if using config.js)
            const response = await fetch(`${ENV.BACKEND_URL}/goals?username=${username}`);
            const allGoals = await response.json();
            
            // Filter to only show incomplete daily goals in the popup
            goalsToDisplay = allGoals.filter(goal => goal.completed === false && goal.type === 'daily');
        } catch (error) {
            console.error("Popup failed to fetch from backend:", error);
            listContainer.innerHTML = '<li style="color: red; padding: 10px;">Backend offline.</li>';
            return;
        }
        

        goalsToDisplay = goalsToDisplay.filter(goal => goal.completed === false && goal.type === 'daily');

        listContainer.innerHTML = ''; 

        if (goalsToDisplay.length === 0) {
            listContainer.innerHTML = '<li style="text-align: center; color: gray; padding: 10px;">You are all caught up for today!</li>';
            return;
        }


        goalsToDisplay.forEach(goal => {
            const li = document.createElement('li');
            li.style.cssText = "background: rgba(54, 211, 153, 0.1); margin-bottom: 8px; padding: 10px; border-radius: 8px; display: flex; align-items: center; gap: 10px;";
            
            li.innerHTML = `
                <input type="checkbox" id="popup-check-${goal.id}" style="width: 18px; height: 18px; cursor: pointer;">
                <label for="popup-check-${goal.id}" id="popup-label-${goal.id}" style="font-size: 0.9rem; font-weight: 500; cursor: pointer; flex: 1;">
                    ${goal.text}
                </label>
            `;
            listContainer.appendChild(li);
			const checkbox = li.querySelector(`#popup-check-${goal.id}`);
            const label = li.querySelector(`#popup-label-${goal.id}`);

            checkbox.addEventListener('change', async (e) => {
				const isChecked = e.target.checked;

                if (isChecked) {
                    label.style.textDecoration = "line-through";
                    label.style.color = "gray";
                    
                    setTimeout(() => {
                        li.style.opacity = "0.3";
                    }, 500);
                } else {
                    label.style.textDecoration = "none";
                    label.style.color = "black";
                    li.style.opacity = "1";
                }

				try {
                    await fetch(`${ENV.BACKEND_URL}/goals`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id: goal.id })
                    });
                } catch (err) {
                    console.error("Failed to update database via popup:", err);
                }

				chrome.runtime.sendMessage({
					action: "UPDATE_GOAL_STATUS",
					goalId: goal.id,
					completed: isChecked
				});
            });
        });
    });
}