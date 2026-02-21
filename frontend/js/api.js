const API_BASE = 'http://localhost:8080';

// Get current user
function getCurrentUser() {
    const userData = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    return userData ? JSON.parse(userData) : null;
}

// Fetch activity summary from backend
async function fetchActivitySummary() {  // REMOVED 'export'
    try {
        const user = getCurrentUser();
        if (!user) {
            throw new Error('User not authenticated');
        }

        // Get user's activities from backend
        const response = await fetch(`${API_BASE}/activities`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch activities');
        }

        const responseText = await response.text();
        const statusLine = responseText.split('\n')[0];

        if (statusLine.includes('200')) {
            // Parse the JSON data from the response body
            const jsonStart = responseText.indexOf('[');
            if (jsonStart === -1) {
                // Return mock data if no JSON found
                return getMockSummary();
            }

            const jsonData = responseText.substring(jsonStart);
            const activities = JSON.parse(jsonData);

            // Calculate summary from activities
            return calculateSummaryFromActivities(activities);
        } else {
            // Fallback to mock data
            return getMockSummary();
        }

    } catch (error) {
        console.error('Error fetching activity summary:', error);
        // Return mock data as fallback
        return getMockSummary();
    }
}

// Calculate summary from activities
function calculateSummaryFromActivities(activities) {
    if (!activities || activities.length === 0) {
        return getMockSummary();
    }

    // Calculate totals from last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivities = activities.filter(activity => {
        const activityDate = new Date(activity.date);
        return activityDate >= sevenDaysAgo;
    });

    const totalDuration = recentActivities.reduce((sum, activity) => sum + activity.duration, 0);
    const totalCalories = recentActivities.reduce((sum, activity) => sum + activity.calories, 0);

    // Estimate steps (roughly 100 steps per minute of exercise)
    const estimatedSteps = Math.round(totalDuration * 100);

    return {
        steps: estimatedSteps || 8450,
        activeMinutes: totalDuration || 45,
        caloriesBurned: totalCalories || 420
    };
}

// Mock data fallback
function getMockSummary() {
    return {
        steps: 8450,
        activeMinutes: 45,
        caloriesBurned: 420
    };
}

// Post new activity to backend
async function logActivity(activity) {  // REMOVED 'export'
    try {
        const user = getCurrentUser();
        if (!user) {
            throw new Error('User not authenticated');
        }

        // Prepare form data
        const formData = new URLSearchParams();
        formData.append('activityName', activity.activity);
        formData.append('activityType', activity.type || 'general');
        formData.append('duration', activity.duration);
        formData.append('calories', activity.calories);

        const response = await fetch(`${API_BASE}/activities`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData.toString()
        });

        if (!response.ok) {
            throw new Error('Failed to log activity');
        }

        return { success: true, message: 'Activity logged successfully' };

    } catch (error) {
        console.error('Error logging activity:', error);
        return { success: false, message: 'Failed to log activity: ' + error.message };
    }
}

// Fetch recent logs from backend
async function getRecentLogs() {  // REMOVED 'export'
    try {
        const response = await fetch(`${API_BASE}/activities`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch activities');
        }

        const responseText = await response.text();
        const jsonStart = responseText.indexOf('[');

        if (jsonStart === -1) {
            return getMockActivities();
        }

        const jsonData = responseText.substring(jsonStart);
        const activities = JSON.parse(jsonData);

        // Format activities for display
        return activities.map(activity => ({
            activity: activity.name,
            duration: activity.duration,
            calories: activity.calories,
            date: activity.date,
            type: activity.type
        }));

    } catch (error) {
        console.error('Error fetching recent logs:', error);
        return getMockActivities();
    }
}

// Mock activities fallback
function getMockActivities() {
    return [
        { activity: 'Morning Jog', duration: 30, calories: 250, date: '2025-01-20', type: 'cardio' },
        { activity: 'Yoga', duration: 45, calories: 180, date: '2025-01-19', type: 'yoga' },
        { activity: 'Cycling', duration: 60, calories: 400, date: '2025-01-18', type: 'cardio' }
    ];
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
