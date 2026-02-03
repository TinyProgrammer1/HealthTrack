// Grab elements
const plannerForm = document.getElementById('planner-form');
const plannerItems = document.getElementById('planner-items');

let activities = [];

// Load from localStorage
window.addEventListener('DOMContentLoaded', () => {
    const stored = localStorage.getItem('activities');
    if (stored) {
        activities = JSON.parse(stored);
        activities.forEach(activity => addActivityToDOM(activity));
    }
});

// Handle form submit
plannerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('activity-name').value;
    const date = document.getElementById('activity-date').value;
    const time = document.getElementById('activity-time').value;
    const duration = document.getElementById('activity-duration').value;

    const activity = { id: Date.now(), name, date, time, duration };

    activities.push(activity);
    localStorage.setItem('activities', JSON.stringify(activities));

    addActivityToDOM(activity);

    // Reset form
    plannerForm.reset();
});

// Function to add activity to DOM
function addActivityToDOM(activity) {
    const li = document.createElement('li');

    li.innerHTML = `
        <div class="planner-item-info">
            <span class="activity-name">${activity.name}</span>
            <span>${activity.date} • ${activity.time} • ${activity.duration} min</span>
        </div>
        <button class="delete-btn">Delete</button>
    `;

    // Delete button functionality
    li.querySelector('.delete-btn').addEventListener('click', () => {
        activities = activities.filter(a => a.id !== activity.id);
        localStorage.setItem('activities', JSON.stringify(activities));
        li.remove();
    });

    plannerItems.appendChild(li);
}
