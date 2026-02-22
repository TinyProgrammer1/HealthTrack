document.addEventListener('DOMContentLoaded', () => {
    // 1. Load saved settings when the page opens
    chrome.storage.sync.get({
        // These are the default values if the user hasn't saved anything yet
        calorieReminders: true,
        workoutReminders: true,
        quietStart: "22:00",
        quietEnd: "08:00"
    }, (items) => {
        document.getElementById('calorie-reminders').checked = items.calorieReminders;
        document.getElementById('workout-reminders').checked = items.workoutReminders;
        document.getElementById('quiet-start').value = items.quietStart;
        document.getElementById('quiet-end').value = items.quietEnd;
    });

    // 2. Save settings when the button is clicked
    document.getElementById('save-btn').addEventListener('click', () => {
        const calorieReminders = document.getElementById('calorie-reminders').checked;
        const workoutReminders = document.getElementById('workout-reminders').checked;
        const quietStart = document.getElementById('quiet-start').value;
        const quietEnd = document.getElementById('quiet-end').value;

        chrome.storage.sync.set({
            calorieReminders: calorieReminders,
            workoutReminders: workoutReminders,
            quietStart: quietStart,
            quietEnd: quietEnd
        }, () => {
            // Update status to let user know options were saved
            const status = document.getElementById('status');
            status.textContent = 'Preferences saved successfully!';
            setTimeout(() => {
                status.textContent = '';
            }, 2000);
            
            // Optional: Notify the background script that settings changed
            // so it can immediately update active alarms
            chrome.runtime.sendMessage({ action: "settingsUpdated" });
        });
    });
});