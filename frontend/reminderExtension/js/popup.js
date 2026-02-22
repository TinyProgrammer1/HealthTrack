// Inside your popup.js
document.addEventListener('DOMContentLoaded', () => {
    
    // Find the settings button
    const settingsBtn = document.getElementById('settings-btn');
    
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            chrome.runtime.openOptionsPage();
        });
    }

});