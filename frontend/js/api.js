// Base URL of your backend (SimpleServer running on port 8080)
const API_BASE = 'http://localhost:8080';

// Mock data for frontend demo (replace with real API calls later)
const mockActivities = [
    { activity: 'Morning Jog', duration: 30, calories: 250, date: '2025-01-20' },
    { activity: 'Yoga', duration: 45, calories: 180, date: '2025-01-19' },
    { activity: 'Cycling', duration: 60, calories: 400, date: '2025-01-18' }
];

// Fetch activity summary (mocked for now)
export async function fetchActivitySummary(username) {
    try {
        const response = await fetch(`${API_BASE}/user/summary`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `username=${encodeURIComponent(username)}`
        });
        const data = await response.json(); // backend should return JSON
        return data;
    } catch (err) {
        console.error('Error fetching activity summary:', err);
        return { steps: 0, activeMinutes: 0, caloriesBurned: 0 };
    }
}

// Post new activity
export async function logActivity(username, activity) {
    try {
        const body = `username=${encodeURIComponent(username)}&activity=${encodeURIComponent(activity.activity)}&duration=${activity.duration}&calories=${activity.calories}&type=${encodeURIComponent(activity.type)}`;

        const response = await fetch(`${API_BASE}/user/log`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body
        });

        const text = await response.text();
        return { success: response.ok, message: text };
    } catch (err) {
        console.error('Error logging activity:', err);
        return { success: false, message: 'Failed to log activity' };
    }
}
// Fetch recent logs

export async function getRecentLogs(username) {
    try {
        const response = await fetch(`${API_BASE}/user/logs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `username=${encodeURIComponent(username)}`
        });
        const data = await response.json();
        return data.logs || [];
    } catch (err) {
        console.error('Error fetching recent logs:', err);
        return [];
    }
}

// Calculate BMI locally
export function calculateBMI(height, weight) {
    const heightM = height / 100;
    return (weight / (heightM * heightM)).toFixed(1);
}