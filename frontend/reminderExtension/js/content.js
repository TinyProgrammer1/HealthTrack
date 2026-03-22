function syncAuthToExtension() {
    const userStr = localStorage.getItem('healthtrack_user');
    
    if (userStr) {
        const userObj = JSON.parse(userStr);
        chrome.runtime.sendMessage({
            action: "syncAuthentication",
            payload: userObj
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