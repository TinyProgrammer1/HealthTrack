/* global chrome */
importScripts('config.js');

// --- 1. ALARM MANAGER ---
// This function clears old alarms and sets new ones based on your saved settings
function setupAlarms() {
    chrome.alarms.clearAll(() => {
        chrome.storage.sync.get({
            calorieReminders: true,
            calorieTrigger: "onOpen",
            calorieTime: "12:00",
            challengeReminders: true,
            challengeTrigger: "onOpen",
            challengeTime: "09:00"
        }, (items) => {
            // Schedule Calorie Reminder if user chose 'scheduled'
            if (items.calorieReminders && items.calorieTrigger === "scheduled") {
                scheduleDailyNotification("calorie-alarm", items.calorieTime);
            }
            // Schedule Challenge Reminder if user chose 'scheduled'
            if (items.challengeReminders && items.challengeTrigger === "scheduled") {
                scheduleDailyNotification("challenge-alarm", items.challengeTime);
            }
        });
    });
}

function scheduleDailyNotification(name, timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    let now = new Date();
    let target = new Date();
    target.setHours(hours, minutes, 0, 0);

    // If time passed today, schedule for tomorrow
    if (target <= now) target.setDate(target.getDate() + 1);

    chrome.alarms.create(name, { when: target.getTime(), periodInMinutes: 1440 });
}

async function fetchOneUserChallengeFromJava() {
    return new Promise((resolve, reject) => {
        chrome.storage.local.get(['currentUser'], async (data) => {
            if (!data.currentUser) {
                console.log("Extension is not logged in.");
                resolve(null); 
                return;
            }
            const username = data.currentUser.user ? data.currentUser.user.username : data.currentUser.username;
            
            try {
                const response = await fetch(`${ENV.BACKEND_URL}/goals?username=${username}`);
                const allGoals = await response.json();
                const unfinishedGoals = allGoals.filter(goal => goal.completed === false || goal.completed === "false");
                let targetGoal = unfinishedGoals.find(goal => goal.type === 'daily');
                if (!targetGoal) {
                    targetGoal = unfinishedGoals.find(goal => goal.type === 'weekly');
                }
                if (targetGoal) {
                    console.log(`Found target challenge: [${targetGoal.type}] ${targetGoal.text}`);
                    resolve({ goal: targetGoal, response: response }); 
                } else {
                    console.log("User has completely finished all active challenges.");
                    resolve({ goal: null, response: response });
                }
                
            } catch (error) {
                console.error("Failed to fetch from Java server:", error);
                reject(error);
            }
        });
    });
}

async function triggerChallengeNotification() {
    const data = await fetchOneUserChallengeFromJava();
    if (data && data.goal) {
        showChallenges(data.goal.text, 0); 
    }
}

// --- 2. THE MESSAGE LISTENER ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "settingsUpdated") {
        console.log("Received signal from popup. Updating alarms...");
        setupAlarms(); // Re-calculate everything since settings changed
        sendResponse({ status: "success" });
    }
    if (message.action === "syncAuthentication") {
        chrome.storage.local.set({ 
            currentUser: message.payload,
            syncedGoals: message.payload.goals
        }, () => {
            console.log("Extension successfully authenticated as:", message.payload.username);
        });
        sendResponse({ status: "Auth synced" });
    }
    if (message.action === "UPDATE_GOAL_STATUS") {
        chrome.tabs.query({}, (tabs) => {
            tabs.forEach(tab => {
                chrome.tabs.sendMessage(tab.id, message).catch(() => {}); 
            });
        });
    }
    return true; // Keeps the message channel open for the response
});

// --- 3. EVENT LISTENERS ---
// Alarm Trigger (Scheduled)
chrome.alarms.onAlarm.addListener((alarm) => {
    chrome.storage.sync.get({ quietStart: "22:00", quietEnd: "08:00" }, async (settings) => {
        if (!isQuietHour(settings.quietStart, settings.quietEnd)) {
            if (alarm.name === "calorie-alarm") {
                showReminder();
            }
            if (alarm.name === "challenge-alarm") {
                console.log("Challenge alarm fired! Fetching from Java...");
                try {
                    const data = await fetchOneUserChallengeFromJava();
                    if (data && data.goal) {
                        showChallenges(`Don't forget: ${data.goal.text}`, 0);
                    } else {
                        console.log("No active goals found for notification.");
                    }
                } catch (error) {
                    console.error("Alarm failed to fetch goals:", error);
                }
            }
        } else {
            console.log("Suppressed scheduled notification due to Quiet Hours.");
        }
    });
});

// Browser Open Trigger (onOpen)
chrome.windows.onCreated.addListener(() => {
    chrome.storage.sync.get({
        calorieReminders: true,
        calorieTrigger: "onOpen",
        challengeReminders: true,
        challengeTrigger: "onOpen",
        quietStart: "22:00",
        quietEnd: "08:00"
    }, (items) => {
        // Check quiet hours before firing
        if (!isQuietHour(items.quietStart, items.quietEnd)) {
            if (items.calorieReminders && items.calorieTrigger === "onOpen") showReminder();
            if (items.challengeReminders && items.challengeTrigger === "onOpen") triggerChallengeNotification();
        }
    });
});

function isQuietHour(startStr, endStr) {
    const now = new Date();
    const currentStr = now.getHours().toString().padStart(2, '0') + ":" +
        now.getMinutes().toString().padStart(2, '0');

    if (startStr > endStr) { // Overnight logic
        return currentStr >= startStr || currentStr <= endStr;
    } else { // Same day logic
        return currentStr >= startStr && currentStr <= endStr;
    }
}

// --- 4. NOTIFICATION FUNCTIONS ---
function showReminder() {
    chrome.notifications.create('log-reminder-id', {
        type: 'basic',
        iconUrl: '../assets/icon.png',
        title: 'HealthTrack Reminder',
        priority: 2,
        message: 'You haven\'t logged your activity yet!',
        buttons: [{ title: 'Quick Log' }, { title: 'Snooze' }]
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
        buttons: [{ title: 'Open Challenges' }]
    });
}

// --- 5. BUTTON INTERACTION LOGIC ---
chrome.notifications.onClicked.addListener((notificationId) => {
    chrome.tabs.create({
        url: ENV.DASHBOARD_URL // TEMP, currently redirects to local index.html
        //url: chrome.runtime.getURL('pages/index.html')
    });
    chrome.notifications.clear(notificationId);
});

chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
    // Handling the "Activity Reminder" Notification
    if (notificationId === 'log-reminder-id') {
        if (buttonIndex === 0) { // "Quick Log"
            chrome.windows.create({
                url: ENV.QUICKLOG_URL, // TEMP, currently opens a smaller window to planner.html
                //url: chrome.runtime.getURL('pages/quickAdd.html'),
                type: 'popup',
                width: 400,
                height: 600,
                focused: true
            });
            chrome.notifications.clear(notificationId);
        }
        else if (buttonIndex === 1) { // "Snooze"
            chrome.storage.sync.get({ snooze: 15 }, (settings) => {
                const snoozeMins = parseInt(settings.snooze, 10);
                chrome.alarms.create("calorie-alarm", { delayInMinutes: snoozeMins });
            });
            chrome.notifications.clear(notificationId);
        }
    }

    // Handling the "Challenge" Notification
    else if (notificationId === 'challenge-reminder-id') {
        if (buttonIndex === 0) { // "Open Challenges"
            chrome.tabs.create({
                url: ENV.DASHBOARD_URL // TEMP, currently redirects to local index.html
                //url: chrome.runtime.getURL('pages/index.html')
            });
            chrome.notifications.clear(notificationId);
        }
    }
});