// TEMP, this event fires when a new window is created
chrome.windows.onCreated.addListener(() => {
    chrome.storage.sync.get({
        calorieReminders: true,
        workoutReminders: true,
        quietStart: "22:00",
        quietEnd: "08:00"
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

function showReminder() {
    chrome.notifications.create('log-reminder-id', {
        type: 'basic',
        iconUrl: '../assets/icon.png',
        title: 'HealthTrack Reminder',
        message: 'You haven\'t logged your activity yet!',
        buttons: [
        { title: 'Open Dashboard' },  // Button Index 0
        { title: 'Quick Log' }        // Button Index 1
        ]
    });
}

function showChallenges(msg, prog) {
    chrome.notifications.create('challenge-reminder-id', {
        type: 'progress',
        iconUrl: '../assets/icon.png',
        title: 'HealthTrack Challenges',
        message: msg,
        progress: prog,
        buttons: [
        { title: 'Open Dashboard' }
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

chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (notificationId === 'reminder-id') {
    
    if (buttonIndex === 0) {
        // Button 0: Open Main Website in a Tab
        chrome.tabs.create({ 
            url: 'http://localhost:8080/index.html' // TEMP, currently redirects to local index.html
        });
        // chrome.tabs.create({ url: 'https://www.your-website.com' });
    } 
    else if (buttonIndex === 1) {
        // Button 1: Open "Mini-View" in a specific small window
        chrome.windows.create({
            url: 'http://localhost:8080/pages/planner.html', // TEMP, currently opens a smaller window to planner.html
            type: 'popup',
            width: 400,
            height: 600,
            focused: true
        });
    }
  }
});