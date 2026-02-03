// Simple mock auth for Sprint 1 demo
document.getElementById('logout-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser')
        // alert('Logged out (demo). In a real app, this would clear tokens/session.');
        document.getElementById('username').textContent = 'Guest';

        window.location.href = 'login.html'; // redirect to login page

        // Notification
        if (typeof showNotification === 'function') {
            showNotification('Logged out successfully!', 'success');
        }
    }
});

// Simulate user login
window.addEventListener('load', () => {
    console.log('HealthTrack frontend loaded.');
    console.log('Backend should be running on http://localhost:8080');

    // Get the current user from localStorage
    const currentUser = localStorage.getItem('currentUser');

    if (currentUser) {
        document.getElementById('username').textContent = currentUser;
    } else {
        document.getElementById('username').textContent = 'Guest';
    }
});