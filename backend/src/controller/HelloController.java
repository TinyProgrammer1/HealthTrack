package src.controller;

import src.model.TrainingData;
import src.server.TrainingDataService;

import java.io.IOException;
import java.time.LocalDate;

public class HelloController {

    public static String handleAddActivity(String requestBody) throws IOException {

        // Example requestBody:
        // activityName=Running&activityType=cardio&duration=30&calories=200

        String[] params = requestBody.split("&");

        String activityName = "";
        String activityType = "";
        int durationMinutes = 0;
        int caloriesBurned = 0;

        for (String param : params) {
            String[] keyValue = param.split("=");
            switch (keyValue[0]) {
                case "activityName":
                    activityName = keyValue[1];
                    break;
                case "activityType":
                    activityType = keyValue[1];
                    break;
                case "durationMinutes":
                    durationMinutes = Integer.parseInt(keyValue[1]);
                    break;
                case "caloriesBurned":
                    caloriesBurned = Integer.parseInt(keyValue[1]);
                    break;
            }
        }

        TrainingData data = new TrainingData(
                "user1", // mock user
                activityName,
                activityType,
                durationMinutes,
                caloriesBurned,
                LocalDate.now()
        );

        boolean success = TrainingDataService.addTrainingData(data);

        if (success) {
            return "{\"status\":\"ok\"}";
        } else {
            return "{\"status\":\"bad\"}";
        }
    }
    public static String handleGetActivities() {

        var activities = TrainingDataService.getTrainingDataByUser("user1");

        StringBuilder json = new StringBuilder();
        json.append("[");

        for (int i = 0; i < activities.size(); i++) {
            var a = activities.get(i);

            json.append("{")
                .append("\"activityName\":\"").append(a.getActivityName()).append("\",")
                .append("\"activitytype\":\"").append(a.getActivityType()).append("\",")
                .append("\"durationMinutes\":").append(a.getDurationMinutes()).append(",")
                .append("\"caloriesBurned\":").append(a.getCaloriesBurned()).append(",")
                .append("\"date\":\"").append(a.getDate()).append("\"")
                .append("}");

            if (i < activities.size() - 1) {
                json.append(",");
            }
        }

        json.append("]");

        return json.toString();
    }

}
