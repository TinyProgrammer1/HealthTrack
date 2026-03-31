package src.controller;

import com.sun.net.httpserver.HttpExchange;
import src.model.Challenge;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.net.URLDecoder;
import java.util.List;

public class ChallengeController {
    private static String readBody(HttpExchange httpExchange) throws IOException {
        return new String(httpExchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    public static void addChallenge(HttpExchange httpExchange) throws IOException {
        String body = readBody(httpExchange);
        String[] list = body.split("&");

        String username = URLDecoder.decode(list[0].split("=")[1], StandardCharsets.UTF_8);
        String type = URLDecoder.decode(list[2].split("=")[1], StandardCharsets.UTF_8);

        Challenge challenge = new Challenge(username, null, type, false);
        ChallengeDatabase.addChallenge(challenge);

        httpExchange.sendResponseHeaders(200, 0);
        httpExchange.getResponseBody().write("Challenge added successfully".getBytes());
        httpExchange.getResponseBody().close();
    }

    public static void getChallenge(HttpExchange httpExchange) throws IOException {
        String query = httpExchange.getRequestURI().getQuery();
        String username = null;
        for (String param : query.split("&")) {
            String[] kv = param.split("=");
            if (kv[0].equals("username")) username = kv[1];
        }

        if (username == null) {
            httpExchange.sendResponseHeaders(400, 0);
            httpExchange.getResponseBody().write("Username required".getBytes());
            httpExchange.getResponseBody().close();
            return;
        }

        List<Challenge> challenges = ChallengeDatabase.getChallengesByUser(username);

        StringBuilder json = new StringBuilder("[");
        for (int i = 0; i < challenges.size(); i++) {
            Challenge c = challenges.get(i);
            json.append("{")
                    .append("\"username\":\"").append(c.getUsername()).append("\",")
                    .append("\"id\":\"").append(c.getId()).append("\",")
                    .append("\"type\":\"").append(c.getType()).append("\",")
                    .append("\"completed\":").append(c.isCompleted()).append(",");

            // Include 14-day activities
            List<String> days = ChallengeDatabase.getChallengeMini(Integer.parseInt(c.getId()));
            json.append("\"days\":[");
            for (int j = 0; j < days.size(); j++) {
                json.append("\"").append(days.get(j)).append("\"");
                if (j < days.size() - 1) json.append(",");
            }
            json.append("]}");

            if (i < challenges.size() - 1) json.append(",");
        }
        json.append("]");

        httpExchange.getResponseHeaders().set("Content-Type", "application/json");
        httpExchange.sendResponseHeaders(200, json.length());
        httpExchange.getResponseBody().write(json.toString().getBytes(StandardCharsets.UTF_8));
        httpExchange.getResponseBody().close();
    }
}