// weekly_performance.js
// Calculates this week's activity totals from localStorage (checked activities)
// and updates the Weekly Performance section on the dashboard.

const WEEKLY_GOALS = {
    calories: 3500,
    steps:    70000,
    duration: 150
};

function formatNumber(n) {
    return n.toLocaleString();
}

function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
}

function loadWeeklyPerformance() {
    const storedUser = localStorage.getItem('healthtrack_user') || sessionStorage.getItem('healthtrack_user');
    if (!storedUser) return;

    const user = JSON.parse(storedUser);
    const username = user.username;

    // Read checked activity log data from localStorage
    const logKey        = `healthtrack_activity_calories_${username}`;
    const activitiesKey = `healthtrack_activities_${username}`;

    const logStored        = localStorage.getItem(logKey);
    const activitiesStored = localStorage.getItem(activitiesKey);

    const logData    = logStored        ? JSON.parse(logStored)        : {};
    const activities = activitiesStored ? JSON.parse(activitiesStored) : [];

    // Build activity id → date map
    const dateMap = {};
    activities.forEach(a => { dateMap[String(a.id)] = a.date; });

    // Define "this week" as the last 7 days (inclusive)
    const now     = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 6);
    weekAgo.setHours(0, 0, 0, 0);

    let totalCalories = 0;
    let totalSteps    = 0;
    let totalDuration = 0;

    Object.entries(logData).forEach(([actId, entry]) => {
        if (!entry || typeof entry !== 'object') return;
        const date = dateMap[actId];
        if (!date) return;
        const actDate = new Date(date + 'T00:00:00');
        if (actDate >= weekAgo) {
            totalCalories += entry.calories || 0;
            totalSteps    += entry.steps    || 0;
            totalDuration += entry.duration || 0;
        }
    });

    // Update stat values
    const calEl  = document.getElementById('weekly-calories');
    const stepEl = document.getElementById('weekly-steps');
    const durEl  = document.getElementById('weekly-duration');

    if (calEl)  calEl.textContent  = formatNumber(totalCalories);
    if (stepEl) stepEl.textContent = formatNumber(totalSteps);
    if (durEl)  durEl.textContent  = formatNumber(totalDuration);

    // Update progress bars
    const calBar  = document.getElementById('weekly-calories-bar');
    const stepBar = document.getElementById('weekly-steps-bar');
    const durBar  = document.getElementById('weekly-duration-bar');

    if (calBar)  calBar.style.width  = clamp((totalCalories / WEEKLY_GOALS.calories) * 100, 0, 100) + '%';
    if (stepBar) stepBar.style.width = clamp((totalSteps    / WEEKLY_GOALS.steps)    * 100, 0, 100) + '%';
    if (durBar)  durBar.style.width  = clamp((totalDuration / WEEKLY_GOALS.duration) * 100, 0, 100) + '%';

    // Update trend message
    const trendEl = document.getElementById('weekly-trend-msg');
    if (trendEl) {
        if (totalCalories === 0 && totalSteps === 0 && totalDuration === 0) {
            trendEl.innerHTML = `<i class="fas fa-info-circle" style="color: var(--gray);"></i>
                <span>Check off completed activities to update stats</span>`;
        } else {
            const pct = Math.round(
                ((totalCalories / WEEKLY_GOALS.calories) +
                 (totalSteps    / WEEKLY_GOALS.steps)    +
                 (totalDuration / WEEKLY_GOALS.duration)) / 3 * 100
            );
            trendEl.innerHTML = `<i class="fas fa-bolt" style="color: var(--warning);"></i>
                <span>${pct}% of weekly targets reached</span>`;
        }
    }
}

window.loadWeeklyPerformance = loadWeeklyPerformance;

window.addEventListener('DOMContentLoaded', loadWeeklyPerformance);
