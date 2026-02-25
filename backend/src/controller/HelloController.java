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
        int duration = 0;
        int calories = 0;

        for (String param : params) {
            String[] keyValue = param.split("=");
            switch (keyValue[0]) {
                case "activityName":
                    activityName = keyValue[1];
                    break;
                case "activityType":
                    activityType = keyValue[1];
                    break;
                case "duration":
                    duration = Integer.parseInt(keyValue[1]);
                    break;
                case "calories":
                    calories = Integer.parseInt(keyValue[1]);
                    break;
            }
        }

        TrainingData data = new TrainingData(
                "user1", // mock user
                activityName,
                activityType,
                duration,
                calories,
                LocalDate.now()
        );

        boolean success = TrainingDataService.addTrainingData(data);

        if (success) {
            return "HTTP/1.1 200 OK\n\nActivity added successfully";
        } else {
            return "HTTP/1.1 400 Bad Request\n\nInvalid activity data";
        }
    }
    public static String handleGetActivities() {

        var activities = TrainingDataService.getTrainingDataByUser("user1");

        StringBuilder json = new StringBuilder();
        json.append("[");

        for (int i = 0; i < activities.size(); i++) {
            var a = activities.get(i);

            json.append("{")
                .append("\"name\":\"").append(a.getActivityName()).append("\",")
                .append("\"type\":\"").append(a.getActivityType()).append("\",")
                .append("\"duration\":").append(a.getDurationMinutes()).append(",")
                .append("\"calories\":").append(a.getCaloriesBurned()).append(",")
                .append("\"date\":\"").append(a.getDate()).append("\"")
                .append("}");

            if (i < activities.size() - 1) {
                json.append(",");
            }
        }

        json.append("]");

        return "HTTP/1.1 200 OK\nContent-Type: application/json\n\n" + json;
    }

}
