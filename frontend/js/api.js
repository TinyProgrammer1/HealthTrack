const API_BASE = 'http://localhost:8080';

// Get current user
function getCurrentUser() {
    const userData = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    return userData ? JSON.parse(userData) : null;
}



function getMockActivities() {
    return [
        { name: 'Morning Jog', duration: 30, calories: 250, date: '2025-01-20', type: 'cardio' },
        { name: 'Yoga', duration: 45, calories: 180, date: '2025-01-19', type: 'yoga' },
        { name: 'Cycling', duration: 60, calories: 400, date: '2025-01-18', type: 'cardio' }
    ];
}

function getMockSummary() {
    return {
        steps: 8450,
        activeMinutes: 45,
        caloriesBurned: 420
    };
}

async function logActivity(activity) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not logged in');

        const formData = new URLSearchParams();
        formData.append('activityName', activity.activityName);
        formData.append('activityType', activity.activityType || 'general');
        formData.append('duration', activity.durationMinutes);
        formData.append('calories', activity.caloriesBurned);

        const response = await fetch(`${API_BASE}/activities`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData.toString()
        });

        if (!response.ok) throw new Error('POST failed');

        return { success: true };

    } catch (error) {
        console.error('logActivity error:', error);

        // fallback: pretend success but don't crash UI
        return { success: false };
    }
}

async function fetchActivities() {
    try {
        const response = await fetch(`${API_BASE}/activities`);

        if (!response.ok) throw new Error('GET failed');

        const text = await response.text();

        const jsonStart = text.indexOf('[');
        if (jsonStart === -1) throw new Error('Invalid response');

        const json = text.substring(jsonStart);
        return JSON.parse(json);

    } catch (error) {
        console.error('fetchActivities error:', error);

        return getMockActivities();
    }
}
function calculateDailySummary(activities) {
    const today = new Date().toISOString().split('T')[0];

    const todayActivities = activities.filter(a => a.date === today);

    return {
        minutes: todayActivities.reduce((s, a) => s + a.durationMinutes, 0),
        calories: todayActivities.reduce((s, a) => s + a.caloriesBurned, 0)
    };
}

function calculateWeeklySummary(activities) {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weekly = activities.filter(a =>
        new Date(a.date) >= weekAgo
    );

    return {
        minutes: weekly.reduce((s, a) => s + a.durationMinutes, 0),
        calories: weekly.reduce((s, a) => s + a.caloriesBurned, 0)
    };
}

async function fetchSummaries() {
    try {
        const activities = await fetchActivities();

        const daily = calculateDailySummary(activities);
        const weekly = calculateWeeklySummary(activities);

        return {
            daily,
            weekly,
            steps: daily.minutes * 100 || getMockSummary().steps
        };

    } catch (error) {
        console.error('fetchSummaries error:', error);

        return getMockSummary();
    }
}

async function getRecentLogs() {
    try {
        const activities = await fetchActivities();

        return activities.map(a => ({
            activity: a.activityName,
            duration: a.durationMinutes,
            calories: a.caloriesBurned,
            date: a.date,
            type: a.activityType
        }));

    } catch (error) {
        console.error('getRecentLogs error:', error);
        return getMockActivities();
    }
}

// Calculate BMI locally
function calculateBMI(height, weight) {  // REMOVED 'export'
    const heightM = height / 100;
    return (weight / (heightM * heightM)).toFixed(1);
}

// Save user measurements to backend
async function saveUserMeasurements(height, weight) {  // REMOVED 'export'
    try {
        const user = getCurrentUser();
        if (!user) {
            throw new Error('User not authenticated');
        }

        const formData = new URLSearchParams();
        formData.append('username', user.username);
        formData.append('height', height);
        formData.append('weight', weight);

        const response = await fetch(`${API_BASE}/user/measurements`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData.toString()
        });

        if (!response.ok) {
            throw new Error('Failed to save measurements');
        }

        return { success: true, message: 'Measurements saved successfully' };

    } catch (error) {
        console.error('Error saving measurements:', error);
        return { success: false, message: 'Failed to save measurements: ' + error.message };
    }
}

