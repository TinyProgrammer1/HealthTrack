// UPDATED AUTH - Calls backend endpoints properly
document.addEventListener('DOMContentLoaded', function() {
    console.log('HealthTrack Auth Loaded');
    const BACKEND_URL = 'http://localhost:8080';

    // Check if already logged in
    const user = localStorage.getItem('healthtrack_user');
    if (user && document.getElementById('username')) {
        const userData = JSON.parse(user);
        document.getElementById('username').textContent = userData.username;
    }

    // ========== LOGIN FORM ==========
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        console.log('Found login form');
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const usernameInput = document.getElementById('login-email');
            const passwordInput = document.getElementById('login-password');

            // Use input value as username (or get from email)
            const username = usernameInput ? usernameInput.value.split('@')[0] : '';
            const password = passwordInput ? passwordInput.value : '';

            console.log('Attempting login for:', username);

            // CALL THE BACKEND /login ENDPOINT
            try {
                const response = await fetch(`${BACKEND_URL}/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
                });

                const responseText = await response.text();
                console.log('Login response:', response.status, responseText);

                if (response.ok) {
                    // ✅ Backend says login is valid
                    localStorage.setItem('healthtrack_user', JSON.stringify({
                        username: username,
                        email: usernameInput?.value || `${username}@example.com`,
                        loggedIn: true
                    }));

                    // Show success and redirect
                    // alert('✅ Login successful!');
                    window.location.href = 'index.html';

                } else {
                    // ❌ Backend says login failed
                    alert(`❌ Login failed: ${responseText}`);
                }

            } catch (error) {
                console.error('Network error:', error);
                alert('❌ Cannot connect to server. Please make sure backend is running on http://localhost:8080');
            }
        });
    }

    // ========== REGISTRATION FORM ==========
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        console.log('Found registration form');
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const username = document.getElementById('reg-username')?.value;
            const password = document.getElementById('reg-password')?.value;
            const confirmPassword = document.getElementById('reg-confirm-password')?.value;

            // Basic validation
            if (password !== confirmPassword) {
                alert('❌ Passwords do not match!');
                return;
            }

            console.log('Attempting registration for:', username);

            // CALL THE BACKEND /register ENDPOINT
            try {
                const response = await fetch(`${BACKEND_URL}/register`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
                });

                const responseText = await response.text();
                console.log('Registration response:', response.status, responseText);

                if (response.ok) {
                    // ✅ Registration successful
                    alert('✅ Account created successfully! You can now log in.');
                    registerForm.reset();

                    // Redirect to login page
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1000);

                } else if (response.status === 409) {
                    // ❌ User already exists
                    alert('❌ Username already exists. Please choose another.');
                } else {
                    // ❌ Other error
                    alert(`❌ Registration failed: ${responseText}`);
                }

            } catch (error) {
                console.error('Network error:', error);
                alert('❌ Cannot connect to server. Please make sure backend is running on http://localhost:8080');
            }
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

    // Check if it should redirect to login
    if (!user && window.location.pathname.includes('index.html')) {
        console.log('Not logged in, redirecting to login page');
        window.location.href = 'login.html';
    }
});

// Make getCurrentUser available globally
window.getCurrentUser = function() {
    const userData = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    return userData ? JSON.parse(userData) : null;
};
