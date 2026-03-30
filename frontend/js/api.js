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
function getPlannerActivities() {
    const user = getCurrentUser();
    if (!user) return [];

    const storageKey = `healthtrack_activities_${user.username}`;
    const stored = localStorage.getItem(storageKey);

    if (!stored) return [];

    return JSON.parse(stored);
}
function normalizePlannerActivities(plannerActivities) {
    return plannerActivities
        .map(a => ({
            activityName: a.name,
            durationMinutes: a.duration,
            caloriesBurned: 65 * (a.duration / 60),
            date: new Date(a.date)
        }));
}

async function logActivity(activity) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not logged in');

        const formData = new URLSearchParams();
        formData.append('userID', activity.user)
        formData.append('activityName', activity.activity);
        formData.append('activityType', activity.Type || 'general');
        formData.append('durationMinutes', activity.duration);
        formData.append('caloriesBurned', activity.calories);
        formData.append('date', activity.date);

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
        const user = getCurrentUser();
        if (!user) throw new Error('User not logged in');

        // Send username as a query parameter
        const response = await fetch(`${API_BASE}/activities?username=${encodeURIComponent(user.username)}`);

        if (!response.ok) throw new Error('GET failed');

        const text = await response.text();

        const jsonStart = text.indexOf('[');
        if (jsonStart === -1) throw new Error('Invalid response');

        const json = text.substring(jsonStart);

        const data = JSON.parse(json);
        if (!data || data.length === 0) {
            console.log('Activites in database is empty');
            const plannerActivities = getPlannerActivities();
            return normalizePlannerActivities(plannerActivities);
        }

        return data;
  
    } catch (error) {
        console.error('fetchActivities error:', error);

        const plannerActivities = getPlannerActivities();
        return normalizePlannerActivities(plannerActivities);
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
        durationMinutes: weekly.reduce((s, a) => s + a.durationMinutes, 0),
        caloriesBurned: weekly.reduce((s, a) => s + a.caloriesBurned, 0)
    };
}

async function fetchSummaries() {
    try {
        const activities = await fetchActivities();

        const daily = calculateDailySummary(activities);
        const weekly = calculateWeeklySummary(activities);
        // daily not to sure right now
        // focus on weekly
        return {
            steps: weekly.durationMinutes * 100,
            durationMinutes: weekly.durationMinutes,
            caloriesBurned: weekly.caloriesBurned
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

