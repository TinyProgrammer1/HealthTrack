package src.model;

import java.time.LocalDate;

public class TrainingData {

    private String userId;
    private String activityName;
    private String activityType;
    private int durationMinutes;
    private int caloriesBurned;
    private LocalDate date;

    public TrainingData(String userId, String activityName, String activityType,
                        int durationMinutes, int caloriesBurned, LocalDate date) {
        this.userId = userId;
        this.activityName = activityName;
        this.activityType = activityType;
        this.durationMinutes = durationMinutes;
        this.caloriesBurned = caloriesBurned;
        this.date = date;
    }

    public String getUserId() {
        return userId;
    }

    public String getActivityName() {
        return activityName;
    }

    public String getActivityType() {
        return activityType;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public int getCaloriesBurned() {
        return caloriesBurned;
    }

    public LocalDate getDate() {
        return date;
    }
}
