// function callBackend() {
//     let steps = document.getElementById("steps").value;
//
//     fetch("http://localhost:8080/hello")
//         .then(response => response.text())
//         .then(data => {
//             document.getElementById("response").innerText = data;
//         })
//         .catch(error => {
//             document.getElementById("response").innerText = "Error connecting to backend";
//         });
// }

// Base URL of your backend (SimpleServer running on port 8080)
const API_BASE = 'http://localhost:8080';

// Mock data for frontend demo (replace with real API calls later)
const mockActivities = [
    { activity: 'Morning Jog', duration: 30, calories: 250, date: '2025-01-20' },
    { activity: 'Yoga', duration: 45, calories: 180, date: '2025-01-19' },
    { activity: 'Cycling', duration: 60, calories: 400, date: '2025-01-18' }
];

// Fetch activity summary (mocked for now)
export async function fetchActivitySummary() {
    // In a real app: fetch(`${API_BASE}/summary`)
    return {
        steps: 8450,
        activeMinutes: 45,
        caloriesBurned: 420
    };
}

// Post new activity
export async function logActivity(activity) {
    // In a real app: fetch(`${API_BASE}/log`, { method: 'POST', body: JSON.stringify(activity) })
    console.log('Activity logged:', activity);
    mockActivities.unshift({ ...activity, date: new Date().toISOString().split('T')[0] });
    return { success: true };
}

// Fetch recent logs
export function getRecentLogs() {
    return mockActivities;
}

// Calculate BMI locally
export function calculateBMI(height, weight) {
    const heightM = height / 100;
    return (weight / (heightM * heightM)).toFixed(1);
}