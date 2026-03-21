document.addEventListener('DOMContentLoaded', () => {
    // 1. Load saved settings when the page opens
    chrome.storage.sync.get({
        // These are the default values if the user hasn't saved anything yet
        calorieReminders: true,
        challengeReminders: true,
        quietStart: "22:00",
        quietEnd: "08:00",
        snooze: 15
    }, (items) => {
        document.getElementById('calorie-reminders').checked = items.calorieReminders;
        document.getElementById('challenge-reminders').checked = items.challengeReminders;
        document.getElementById('quiet-start').value = items.quietStart;
        document.getElementById('quiet-end').value = items.quietEnd;
        document.getElementById('snooze').value = items.snooze;
    });

    // 2. Save settings when the button is clicked
    document.getElementById('save-btn').addEventListener('click', () => {
        const calorieReminders = document.getElementById('calorie-reminders').checked;
        const challengeReminders = document.getElementById('challenge-reminders').checked;
        const quietStart = document.getElementById('quiet-start').value;
        const quietEnd = document.getElementById('quiet-end').value;
        const snooze = document.getElementById('snooze').value;

        chrome.storage.sync.set({
            calorieReminders: calorieReminders,
            challengeReminders: challengeReminders,
            quietStart: quietStart,
            quietEnd: quietEnd,
            snooze: snooze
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