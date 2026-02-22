package src.server;

import src.model.TrainingData;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class TrainingDataService {

    private static final List<TrainingData> trainingDataList = new ArrayList<>();

    // Add new training activity
    public static boolean addTrainingData(TrainingData data) {

        if (data == null) return false;

        if (data.getUserId() == null || data.getUserId().isEmpty()) return false;
        if (data.getActivityName() == null || data.getActivityName().isEmpty()) return false;
        if (data.getDurationMinutes() <= 0) return false;
        if (data.getCaloriesBurned() < 0) return false;
        if (data.getDate() == null) return false;

        trainingDataList.add(data);
        return true;
    }

    // Get all training data for a user
    public static List<TrainingData> getTrainingDataByUser(String userId) {
        return trainingDataList.stream()
                .filter(data -> data.getUserId().equals(userId))
                .collect(Collectors.toList());
    }

    // Get training data within a date range (for analytics)
    public static List<TrainingData> getTrainingDataByDateRange(
            String userId, LocalDate startDate, LocalDate endDate) {

        return trainingDataList.stream()
                .filter(data -> data.getUserId().equals(userId))
                .filter(data -> !data.getDate().isBefore(startDate)
                             && !data.getDate().isAfter(endDate))
                .collect(Collectors.toList());
    }
}
