package src.model;

public class ActivityLog {
    private int id;
    private String username;
    private String activityName;
    private String date;
    private int duration;
    private int caloriesBurned;
    private int steps;

    public ActivityLog(int id, String username, String activityName, String date, int duration, int caloriesBurned, int steps) {
        this.id = id;
        this.username = username;
        this.activityName = activityName;
        this.date = date;
        this.duration = duration;
        this.caloriesBurned = caloriesBurned;
        this.steps = steps;
    }

    public int getId() { return id; }
    public String getUsername() { return username; }
    public String getActivityName() { return activityName; }
    public String getDate() { return date; }
    public int getDuration() { return duration; }
    public int getCaloriesBurned() { return caloriesBurned; }
    public int getSteps() { return steps; }
}
