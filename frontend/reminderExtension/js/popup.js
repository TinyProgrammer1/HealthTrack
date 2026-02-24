document.addEventListener('DOMContentLoaded', () => {
	const mainView = document.getElementById('main-view');
	const settingsView = document.getElementById('settings-view');
	const toggleViewBtn = document.getElementById('toggle-view-btn');
	const saveBtn = document.getElementById('save-btn');
	const dashboardBtn = document.getElementById('open-dashboard');

	let isSettingsOpen = false;

	// View Toggler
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

	// Load Preferences from Chrome Sync
	function loadSettings() {
		chrome.storage.sync.get({
			calorieReminders: true,
			workoutReminders: true,
			quietStart: "22:00",
			quietEnd: "08:00",
            snooze: 15
		}, (items) => {
			document.getElementById('calorie-reminders').checked = items.calorieReminders;
			document.getElementById('workout-reminders').checked = items.workoutReminders;
			document.getElementById('quiet-start').value = items.quietStart;
			document.getElementById('quiet-end').value = items.quietEnd;
            document.getElementById('snooze').value = items.snooze;
		});
	}

	// Save Preferences
	saveBtn.addEventListener('click', () => {
		const settings = {
			calorieReminders: document.getElementById('calorie-reminders').checked,
			workoutReminders: document.getElementById('workout-reminders').checked,
			quietStart: document.getElementById('quiet-start').value,
			quietEnd: document.getElementById('quiet-end').value,
            snooze: document.getElementById('snooze').value
		};

		chrome.storage.sync.set(settings, () => {
			const status = document.getElementById('status');
			status.textContent = 'Settings Saved!';
			setTimeout(() => { status.textContent = ''; }, 2000);
		});
	});

	// Link to Web App
	dashboardBtn.addEventListener('click', () => {
		chrome.tabs.create({ url: 'http://localhost:8080/index.html' });
	});
});