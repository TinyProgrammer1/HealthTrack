import { fetchActivitySummary, logActivity, getRecentLogs, calculateBMI } from './api.js';

// Initialize dashboard with enhanced features
document.addEventListener('DOMContentLoaded', () => {
    loadSummary();
    updateRecentLogs();
    setupEventListeners();
    setupAnimations();
});

// Enhanced summary loading with animations
async function loadSummary() {
    const username = localStorage.getItem('currentUser') || '';
    if (!username) return;

    const summary = await fetchActivitySummary(username);

    // Animate numbers counting up
    animateValue(stepsCount, 0, summary.steps, 1000);
    animateValue(activeMins, 0, summary.activeMinutes, 800);
    animateValue(caloriesBurned, 0, summary.caloriesBurned, 800);
}

// Animate number counting
function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        element.textContent = value.toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Enhanced activity logging
activityForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const activity = {
        activity: document.getElementById('activity-name').value,
        duration: parseInt(document.getElementById('activity-duration').value),
        calories: parseInt(document.getElementById('activity-calories').value),
        type: document.getElementById('activity-type').value
    };

    // Show loading state
    const submitBtn = activityForm.querySelector('button');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    submitBtn.disabled = true;

    try {
        const username = localStorage.getItem('currentUser') || '';
        if (!username) {
            showNotification('Please log in to log activities', 'error');
            return;
        }

        await logActivity(username, activity);

        // Show success animation
        submitBtn.innerHTML = '<i class="fas fa-check"></i> Added!';
        submitBtn.style.background = 'linear-gradient(to right, #36D399, #2ECC71)';

        setTimeout(() => {
            activityForm.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            submitBtn.style.background = '';

            // Show notification
            showNotification('Activity logged successfully!', 'success');
        }, 1000);

        updateRecentLogs();
    } catch (error) {
        submitBtn.innerHTML = '<i class="fas fa-times"></i> Error';
        submitBtn.style.background = 'linear-gradient(to right, #FF6584, #FF4757)';
        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            submitBtn.style.background = '';
            showNotification('Failed to log activity', 'error');
        }, 1500);
    }
});

// Enhanced BMI calculator with visual feedback
bmiForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);

    if (height && weight) {
        const bmi = calculateBMI(height, weight);
        let category = '';
        let categoryColor = '';

        if (bmi < 18.5) {
            category = 'Underweight';
            categoryColor = '#4A90E2';
        } else if (bmi < 25) {
            category = 'Normal';
            categoryColor = '#36D399';
        } else if (bmi < 30) {
            category = 'Overweight';
            categoryColor = '#FFB347';
        } else {
            category = 'Obese';
            categoryColor = '#FF6584';
        }

        // Animate BMI display
        const bmiValue = document.querySelector('.bmi-value .value');
        const bmiCategory = document.querySelector('.bmi-category .category');

        animateValue(bmiValue, 0, bmi, 1500);
        bmiCategory.textContent = category;
        bmiCategory.style.color = categoryColor;

        // Highlight BMI scale
        highlightBMIScale(category);

        // Show health tip
        showHealthTip(category, bmi);
    }
});

// Highlight BMI scale segment
function highlightBMIScale(category) {
    document.querySelectorAll('.scale-segment').forEach(segment => {
        segment.style.opacity = '0.6';
        segment.style.transform = 'scale(0.95)';
    });

    const activeSegment = document.querySelector(`.${category.toLowerCase()}`);
    if (activeSegment) {
        activeSegment.style.opacity = '1';
        activeSegment.style.transform = 'scale(1.05)';
        activeSegment.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
    }
}

// Show health tips based on BMI
function showHealthTip(category, bmi) {
    const tips = {
        'Underweight': `Your BMI is ${bmi}. Consider increasing calorie intake with nutrient-dense foods.`,
        'Normal': `Great! Your BMI ${bmi} is in the healthy range. Keep up the good work!`,
        'Overweight': `Your BMI is ${bmi}. Regular exercise and balanced diet can help reach your goals.`,
        'Obese': `Your BMI is ${bmi}. Consider consulting a healthcare professional for guidance.`
    };

    showNotification(tips[category], 'info');
}

// Enhanced recent logs table
async  function updateRecentLogs() {
    const username = localStorage.getItem('currentUser') || '';
    if (!username) return;

    const logs = await getRecentLogs(username);
    logsTable.innerHTML = '';

    logs.forEach((log, index) => {
        const row = document.createElement('tr');
        row.style.animationDelay = `${index * 0.1}s`;
        row.classList.add('fade-in-row');

        // Determine icon based on activity type
        let icon = '🏃‍♂️';
        if (log.activity.toLowerCase().includes('yoga')) icon = '🧘‍♀️';
        if (log.activity.toLowerCase().includes('cycle')) icon = '🚴‍♂️';
        if (log.activity.toLowerCase().includes('swim')) icon = '🏊‍♂️';

        row.innerHTML = `
            <td><span class="activity-icon">${icon}</span> ${log.activity}</td>
            <td><span class="tag tag-cardio">Cardio</span></td>
            <td>${log.duration} min</td>
            <td><strong>${log.calories}</strong> cal</td>
            <td>${log.date}</td>
            <td><span class="status status-complete">Completed</span></td>
            <td>
                <button class="btn-icon" title="Edit"><i class="fas fa-edit"></i></button>
                <button class="btn-icon delete-btn" title="Delete"><i class="fas fa-trash"></i></button>
            </td>
        `;
        logsTable.appendChild(row);
    });
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
    `;

    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Setup animations
function setupAnimations() {
    // Add hover effects to cards
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px) scale(1.02)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 12px;
        transform: translateX(400px);
        transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        z-index: 1000;
        border-left: 4px solid var(--primary);
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification-success {
        border-left-color: var(--success);
    }
    
    .notification-error {
        border-left-color: var(--secondary);
    }
    
    .notification-info {
        border-left-color: var(--info);
    }
    
    .fade-in-row {
        animation: fadeInUp 0.5s ease-out forwards;
        opacity: 0;
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .tag {
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
    }
    
    .tag-cardio {
        background: rgba(255, 101, 132, 0.1);
        color: var(--secondary);
    }
    
    .status {
        padding: 5px 15px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
    }
    
    .status-complete {
        background: rgba(54, 211, 153, 0.1);
        color: var(--success);
    }
    
    .btn-icon {
        background: none;
        border: none;
        color: var(--gray);
        cursor: pointer;
        padding: 8px;
        border-radius: 8px;
        transition: var(--transition);
        width: auto;
    }
    
    .btn-icon:hover {
        background: rgba(108, 99, 255, 0.1);
        color: var(--primary);
    }
    
    .activity-icon {
        font-size: 1.2rem;
        margin-right: 8px;
    }
`;
document.head.appendChild(style);