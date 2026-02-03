// Enhanced authentication logic
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in (for demo purposes)
    const currentUser = localStorage.getItem('healthtrack_user');

    if (currentUser) {
        const user = JSON.parse(currentUser);
        if (document.getElementById('username')) {
            document.getElementById('username').textContent = user.name;
        }
    }
});

// Logout function
document.getElementById('logout-btn')?.addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser')
        // alert('Logged out (demo). In a real app, this would clear tokens/session.');
        document.getElementById('username').textContent = 'Guest';

        window.location.href = 'login.html'; // redirect to login page

        // Notification
        if (typeof showNotification === 'function') {
            showNotification('Logged out successfully!', 'success');
        }
        localStorage.removeItem('healthtrack_user');
        alert('Logged out successfully!');
        window.location.href = 'login.html';
    }
});

// Simulate user login (for demo)
window.addEventListener('load', function() {
    console.log('HealthTrack frontend loaded.');

    // Set demo user if none exists
    if (!localStorage.getItem('healthtrack_user')) {
        const demoUser = {
            name: 'Alex Johnson',
            email: 'alex@example.com',
            memberSince: 'Jan 2024',
            premium: true
        };
        localStorage.setItem('healthtrack_user', JSON.stringify(demoUser));
    }
    console.log('Backend should be running on http://localhost:8080');

    // Get the current user from localStorage
    const currentUser = localStorage.getItem('currentUser');

    if (currentUser) {
        document.getElementById('username').textContent = currentUser;
    } else {
        document.getElementById('username').textContent = 'Guest';
    }
});

// Navigation functions
function navigateToDashboard() {
    window.location.href = 'index.html';
}

function navigateToLogin() {
    window.location.href = 'login.html';
}

function navigateToRegister() {
    window.location.href = 'registration.html';
}

// Quick login for demo
function quickLogin() {
    localStorage.setItem('healthtrack_user', JSON.stringify({
        name: 'Demo User',
        email: 'demo@healthtrack.com',
        memberSince: 'Today',
        premium: false
    }));
    window.location.href = 'index.html';
}