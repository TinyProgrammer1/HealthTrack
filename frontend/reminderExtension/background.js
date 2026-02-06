// TEMP, this event fires when a new window is created
chrome.windows.onCreated.addListener(() => {
    showReminder();
});
/* Actual implementation will make a request to User/UserManager and check to see if any activity has been logged yet for the day
chrome.windows.onCreated.addListener(() => {
    if (noActivityLogged() and !stop)
        showReminder();
        stop = true
});
*/

function showReminder() {
    chrome.notifications.create('reminder-id', {
        type: 'basic',
        iconUrl: 'icon.png',
        title: 'HealthTrack Reminder',
        message: 'You haven\'t logged your activity yet!',
        buttons: [
        { title: 'Open Dashboard' },  // Button Index 0
        { title: 'Quick Log' }        // Button Index 1
        ]
    });
}

chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (notificationId === 'reminder-id') {
    
    if (buttonIndex === 0) {
        // Button 0: Open Main Website in a Tab
        chrome.tabs.create({ 
            //url: 'http://localhost:8080/index.html' // TEMP, currently redirects to local index.html
            url: chrome.runtime.getURL('pages/index.html')
        });
        // chrome.tabs.create({ url: 'https://www.your-website.com' });
    } 
    else if (buttonIndex === 1) {
        // Button 1: Open "Mini-View" in a specific small window
        chrome.windows.create({
            // url: 'http://localhost:8080/pages/planner.html', // TEMP, currently opens a smaller window to planner.html
            url: chrome.runtime.getURL('pages/quickAdd.html'), 
            type: 'popup',
            width: 400,
            height: 600,
            focused: true
        });
    }
  }
});