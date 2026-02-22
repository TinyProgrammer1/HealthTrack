// timeline_shared.js

// -----------------------------
// Timeline classification (moved from planner_ui.js)
// -----------------------------
function getActivityTimeline(activity) {
    const now = new Date();
    const activityDate = new Date(`${activity.date}T${activity.time}`);

    // Completed
    if (activity.completedAt) {
        return 'Completed';
    }

    const diffDays = Math.floor(
        (activityDate - now) / (1000 * 60 * 60 * 24)
    );

    if (diffDays <= 0) {
        return 'Today';
    }
    else if (diffDays <= 7) {
        return 'This Week';
    }
    else if (diffDays <= 14) {
        return 'Next Week';
    }
    else {
        return 'Later';
    }
}

// -----------------------------
// Sort activities by date/time
// -----------------------------
function sortActivitiesByDateTime(activities) {
    return [...activities].sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA - dateB;
    });
}

// -----------------------------
// Group activities by timeline
// -----------------------------
function groupActivitiesByTimeline(activities) {
    const grouped = {
        'Today': [],
        'This Week': [],
        'Next Week': [],
        'Later': [],
        'Completed': []
    };

    activities.forEach(activity => {
        const timeline = getActivityTimeline(activity);
        if (grouped[timeline]) {
            grouped[timeline].push(activity);
        }
    });

    // Sort each group
    Object.keys(grouped).forEach(key => {
        grouped[key] = sortActivitiesByDateTime(grouped[key]);
    });

    return grouped;
}

// -----------------------------
// Timeline order for display
// -----------------------------
const TIMELINE_ORDER = ['Today', 'This Week', 'Next Week', 'Later', 'Completed'];

// -----------------------------
// Comprehensive activity icon mapping
// -----------------------------
function getActivityIcon(activityName) {
    if (!activityName || typeof activityName !== 'string') {
        return 'fa-heartbeat'; // Default for invalid input
    }

    const name = activityName.toLowerCase().trim();

    // Cardio & Running
    if (name.includes('run') || name.includes('jog') || name.includes('sprint'))
        return 'fa-running';

    // Walking
    if (name.includes('walk') || name.includes('hike') || name.includes('trek'))
        return 'fa-walking';

    // Swimming
    if (name.includes('swim') || name.includes('lap') || name.includes('pool'))
        return 'fa-swimmer';

    // Cycling
    if (name.includes('bike') || name.includes('cycle') || name.includes('spin'))
        return 'fa-biking';

    // Yoga & Flexibility
    if (name.includes('yoga') || name.includes('stretch') || name.includes('pilates'))
        return 'fa-praying-hands';

    // Strength Training
    if (name.includes('gym') || name.includes('lift') || name.includes('weight') ||
        name.includes('strength') || name.includes('crossfit') || name.includes('workout'))
        return 'fa-dumbbell';

    // Sports
    if (name.includes('football') || name.includes('soccer') || name.includes('rugby'))
        return 'fa-futbol';

    if (name.includes('basketball') || name.includes('hoop'))
        return 'fa-basketball-ball';

    if (name.includes('tennis') || name.includes('badminton') || name.includes('squash'))
        return 'fa-table-tennis';

    if (name.includes('golf'))
        return 'fa-golf-ball';

    // Dance & Cardio
    if (name.includes('dance') || name.includes('zumba') || name.includes('aerobics'))
        return 'fa-music';

    // Boxing & Martial Arts
    if (name.includes('box') || name.includes('kickbox') || name.includes('martial') ||
        name.includes('karate') || name.includes('taekwondo') || name.includes('judo'))
        return 'fa-fist-raised';

    // Rowing
    if (name.includes('row') || name.includes('rowing'))
        return 'fa-rowing';

    // Climbing
    if (name.includes('climb') || name.includes('boulder'))
        return 'fa-mountain';

    // Skiing/Snowboarding
    if (name.includes('ski') || name.includes('snowboard'))
        return 'fa-skiing';

    // Default icon for unknown activities
    return 'fa-heartbeat';
}

// -----------------------------
// Format activity display text
// -----------------------------
function formatActivityDisplay(activity) {
    return `${activity.name} — ${activity.date} • ${activity.time} • ${activity.duration} min`;
}

// Make functions globally available
window.TimelineShared = {
    getActivityTimeline,
    sortActivitiesByDateTime,
    groupActivitiesByTimeline,
    getActivityIcon,
    formatActivityDisplay,
    TIMELINE_ORDER
};