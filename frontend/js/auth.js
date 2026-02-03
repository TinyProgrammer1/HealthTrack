// SUPER SIMPLE AUTH - Just redirects to dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('HealthTrack Auth Loaded');

    // Check if already logged in
    const user = localStorage.getItem('healthtrack_user');
    if (user && document.getElementById('username')) {
        const userData = JSON.parse(user);
        document.getElementById('username').textContent = userData.username;
    }

    // Setup login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        console.log('Found login form');
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault(); // Stop form from refreshing page
            console.log('Login button clicked!');

            // Get email or use default
            const emailInput = document.getElementById('login-email');
            const email = emailInput ? emailInput.value : 'Demo User';

            // Save user to localStorage
            localStorage.setItem('healthtrack_user', JSON.stringify({
                username: email.split('@')[0] || 'Demo User',
                email: email,
                loggedIn: true
            }));

            console.log('Saved user, redirecting to dashboard...');

            // Redirect to dashboard IMMEDIATELY
            window.location.href = 'index.html';
        });
    }

    // Setup registration form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        console.log('Found registration form');
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Register button clicked!');

            // Get username or use default
            const usernameInput = document.getElementById('reg-username');
            const username = usernameInput ? usernameInput.value : 'New User';

            // Save user
            localStorage.setItem('healthtrack_user', JSON.stringify({
                username: username,
                email: document.getElementById('reg-email')?.value || 'user@example.com',
                loggedIn: true
            }));

            console.log('Saved new user, redirecting...');

            // Redirect to dashboard
            window.location.href = 'index.html';
        });
    }

    // Demo login button
    const demoBtn = document.getElementById('demoLogin');
    if (demoBtn) {
        demoBtn.addEventListener('click', function() {
            console.log('Demo login clicked');
            localStorage.setItem('healthtrack_user', JSON.stringify({
                username: 'Demo User',
                email: 'demo@healthtrack.com',
                loggedIn: true
            }));
            window.location.href = 'index.html';
        });
    }

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Logout?')) {
                localStorage.removeItem('healthtrack_user');
                window.location.href = 'login.html';
            }
        });
    }

    // Check if should redirect to login
    if (!user && window.location.pathname.includes('index.html')) {
        console.log('Not logged in, redirecting to login page');
        window.location.href = 'login.html';
    }
});