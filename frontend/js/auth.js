// Simple mock auth for Sprint 1 demo
document.getElementById('logout-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
        alert('Logged out (demo). In a real app, this would clear tokens/session.');
        document.getElementById('username').textContent = 'Guest';
    }
});

// Simulate user login
window.addEventListener('load', () => {
    console.log('HealthTrack frontend loaded.');
    console.log('Backend should be running on http://localhost:8080');
});