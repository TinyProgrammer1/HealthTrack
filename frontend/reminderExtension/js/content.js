function syncAuthToExtension() {
    const userStr = localStorage.getItem('healthtrack_user');
    
    if (userStr) {
        const userObj = JSON.parse(userStr);
        const goalsStr = localStorage.getItem(`healthtrack_goals_${userObj.username}`);
        const userGoals = goalsStr ? JSON.parse(goalsStr) : [];
        chrome.runtime.sendMessage({
            action: "syncAuthentication",
            payload: {
                user: userObj,
                goals: userGoals
            }
        });
        console.log("HealthTrack: Sent auth data to extension.");
    }
}


syncAuthToExtension();

// listen for when the user logs in (storage event)
window.addEventListener('storage', (e) => {
    if (e.key === 'healthtrack_user') {
        syncAuthToExtension();
    }
});

// Listen for messages coming backwards from the extension
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "UPDATE_GOAL_STATUS") {
        
        const userStr = localStorage.getItem('healthtrack_user');
        if (!userStr) return;
        
        const userObj = JSON.parse(userStr);
        const storageKey = `healthtrack_goals_${userObj.username}`;
        
        // Grab the goals, find the one we clicked, and update its status
        let goals = JSON.parse(localStorage.getItem(storageKey) || "[]");
        const goalIndex = goals.findIndex(g => g.id === message.goalId);
        
        if (goalIndex !== -1) {
            goals[goalIndex].completed = message.completed;
            localStorage.setItem(storageKey, JSON.stringify(goals));
            
            // Optional: Reload the page slightly so the dashboard visually updates immediately
            location.reload(); 
        }
    }
});