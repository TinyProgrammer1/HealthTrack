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
		chrome.tabs.create({ url: 'http://localhost:8080/index.html' });
	});
});