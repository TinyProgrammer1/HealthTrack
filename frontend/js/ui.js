import { fetchActivitySummary, logActivity, getRecentLogs, calculateBMI } from './api.js';

// DOM Elements
const stepsCount = document.getElementById('steps-count');
const activeMins = document.getElementById('active-mins');
const caloriesBurned = document.getElementById('calories-burned');
const refreshBtn = document.getElementById('refresh-summary');
const activityForm = document.getElementById('activity-form');
const bmiForm = document.getElementById('bmi-form');
const bmiResult = document.getElementById('bmi-result');
const logsTable = document.getElementById('logs-table');

// Load summary on page load
async function loadSummary() {
    const summary = await fetchActivitySummary();
    stepsCount.textContent = summary.steps.toLocaleString();
    activeMins.textContent = summary.activeMinutes;
    caloriesBurned.textContent = summary.caloriesBurned;
}

// Refresh summary button
refreshBtn.addEventListener('click', loadSummary);

// Submit new activity
activityForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const activity = {
        activity: document.getElementById('activity-name').value,
        duration: parseInt(document.getElementById('activity-duration').value),
        calories: parseInt(document.getElementById('activity-calories').value)
    };

    await logActivity(activity);
    activityForm.reset();
    alert('Activity logged successfully!');
    updateRecentLogs();
});

// BMI Calculator
bmiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);

    if (height && weight) {
        const bmi = calculateBMI(height, weight);
        let category = '';
        if (bmi < 18.5) category = 'Underweight';
        else if (bmi < 25) category = 'Normal';
        else if (bmi < 30) category = 'Overweight';
        else category = 'Obese';

        bmiResult.innerHTML = `<strong>BMI: ${bmi}</strong> – ${category}`;
        bmiResult.style.color = '#00b894';
    }
});

// Update recent logs table
function updateRecentLogs() {
    const logs = getRecentLogs();
    logsTable.innerHTML = '';
    logs.forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.activity}</td>
            <td>${log.duration}</td>
            <td>${log.calories}</td>
            <td>${log.date}</td>
            <td><button class="delete-btn">Delete</button></td>
        `;
        logsTable.appendChild(row);
    });
}

// Add challenge button
document.getElementById('add-challenge').addEventListener('click', () => {
    const challenge = prompt('Enter a new daily challenge:');
    if (challenge) {
        const list = document.getElementById('reminders-list');
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-bullseye"></i> ${challenge}`;
        list.appendChild(li);
    }
});

// Initialize UI
loadSummary();
updateRecentLogs();