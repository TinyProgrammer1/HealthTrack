package src.controller;

import src.model.TrainingData;
import src.model.User;
import src.server.TrainingDataService;

import java.io.IOException;
import java.time.LocalDate;
import java.util.Date;

public class HelloController {

    public static String handleAddActivity(String requestBody) throws IOException {

        // Example requestBody:
        // activityName=Running&activityType=cardio&duration=30&calories=200

        String[] params = requestBody.split("&");

        String username = "";
        String activityName = "";
        String activityType = "";
        int durationMinutes = 0;
        int caloriesBurned = 0;
        LocalDate date = LocalDate.now();

        for (String param : params) {
            String[] keyValue = param.split("=");
            switch (keyValue[0]) {
                case "userID":
                    username = keyValue[1];
                    break;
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
                case "date":
                    date  = LocalDate.parse(keyValue[1]);
                    
            }
        }

        // Check if user exists
        User user = UserDatabase.getUser(username);
        if (user == null) {
            return "{\"status\":\"bad\", \"message\":\"User not found\"}";
        }

        TrainingData data = new TrainingData(
                username, 
                activityName,
                activityType,
                durationMinutes,
                caloriesBurned,
                date
        );
        
        if (!UserDatabase.doesUserExist(username)) {
            return "{\"status\":\"error\",\"message\":\"User not found\"}";
        }
        boolean success = TrainingDataService.addTrainingData(data);

        if (success) {
            return "{\"status\":\"ok\"}";
        } else {
            return "{\"status\":\"bad\"}";
        }
    }
    public static String handleGetActivities(String username) {
        
        if (!UserDatabase.doesUserExist(username)) {
             return "[]";
        }

        var activities = TrainingDataService.getTrainingDataByUser(username);

        StringBuilder json = new StringBuilder();
        json.append("[");

        for (int i = 0; i < activities.size(); i++) {
            var a = activities.get(i);

            json.append("{")
                .append("\"activityName\":\"").append(a.getActivityName()).append("\",")
                .append("\"activityType\":\"").append(a.getActivityType()).append("\",")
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
