// TEMP, this event fires when a new window is created
chrome.windows.onCreated.addListener(() => {
    chrome.storage.sync.get({
        calorieReminders: true,
        workoutReminders: true,
        quietStart: "22:00",
        quietEnd: "08:00",
        snooze: 15
    }, (settings) => {
        if (isQuietHour(settings.quietStart, settings.quietEnd)) {
            console.log("Currently in quiet hours. Suppressing notifications.");
            return;
        }
        else if (settings.calorieReminders) {showReminder();}
        else if (settings.workoutReminders) {showChallenges("testing", 42);}
    });
});
/* Actual implementation will make a request to User/UserManager and check to see if any activity has been logged yet for the day
chrome.windows.onCreated.addListener(() => {
    if (noActivityLogged() and !stop)
        showReminder();
        stop = true
});
*/

chrome.notifications.onClicked.addListener((notificationId) => {
    console.log(`User clicked on notification: ${notificationId}`);
    chrome.tabs.create({ 
        url: 'http://localhost:8080/index.html' 
    });
    chrome.notifications.clear(notificationId);
});

function showReminder() {
    chrome.notifications.create('log-reminder-id', {
        type: 'basic',
        iconUrl: '../assets/icon.png',
        title: 'HealthTrack Reminder',
        priority: 2,
        message: 'You haven\'t logged your activity yet!',
        buttons: [
        { title: 'Quick Log' },  // Button Index 0
        { title: 'Snooze' }        // Button Index 1
        ]
    });
}

function showChallenges(msg, prog) {
    chrome.notifications.create('challenge-reminder-id', {
        type: 'progress',
        iconUrl: '../assets/icon.png',
        title: 'HealthTrack Challenges',
        priority: 2,
        message: msg,
        progress: prog,
        buttons: [
        { title: 'Open Challenges' }
        ]
    });
}

function isQuietHour(startStr, endStr) {
    const now = new Date();
    const currentStr = now.getHours().toString().padStart(2, '0') + ":" + 
                       now.getMinutes().toString().padStart(2, '0');

    if (startStr > endStr) { //overnight
        return currentStr >= startStr || currentStr <= endStr;
    } else { //same day
        return currentStr >= startStr && currentStr <= endStr;
    }
}

function _startWorkTimer(minutes, task) {
    chrome.alarms.create(task, { delayInMinutes: minutes });
}

chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (notificationId === 'log-reminder-id') {
    if (buttonIndex === 0) { // Button 0: Open "Mini-View" in a specific small window
        chrome.windows.create({
            url: 'http://localhost:8080/pages/planner.html', // TEMP, currently opens a smaller window to planner.html
            type: 'popup',
            width: 400,
            height: 600,
            focused: true
        });
    } 
    else if (buttonIndex === 1) { // Button 1: Snooze notification to reappear after "minutes" min
        chrome.storage.sync.get({ snoozeDuration: 15 }, (settings) => {
            _startWorkTimer(settings.snoozeDuration); 
        });
        chrome.notifications.clear(notificationId);
    }
  }
  else if (notificationId == 'challenge-reminder-id') {
    if (buttonIndex === 0) { // Button 0: Open new tab to challenges page
        chrome.tabs.create({ 
        url: 'http://localhost:8080/index.html' // TEMP, intended to direct to challenges page
    });
    } 
  }
});

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "log-timer") {
        showReminder()
    }
});