package src.controller;
import com.sun.net.httpserver.HttpExchange;
import src.model.Challenge;
import src.model.Food;
import src.model.User;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.net.URLDecoder;
import java.util.ArrayList;
import java.util.List;

public class ChallengeController
{
    private static String readBody(HttpExchange httpExchange) throws IOException {
        return new String(httpExchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    public static void addChallenge(HttpExchange httpExchange) throws IOException {
        String body = readBody(httpExchange);
        String[] list = body.split("&");

        String username = URLDecoder.decode(list[0].split("=")[1], StandardCharsets.UTF_8); //decoder helps us split the string
        String id = URLDecoder.decode(list[0].split("=")[1], StandardCharsets.UTF_8); //decoder helps us split the string
        String title = URLDecoder.decode(list[1].split("=")[1], StandardCharsets.UTF_8);
        String type = URLDecoder.decode(list[2].split("=")[1], StandardCharsets.UTF_8);
        Integer unit = Integer.valueOf(URLDecoder.decode(list[7].split("=")[1], StandardCharsets.UTF_8));

        Challenge challenge = new Challenge(username, id, title, type, false, unit);

        ChallengeDatabase.addChallenge(challenge);

        httpExchange.sendResponseHeaders(200, 0);
        httpExchange.getResponseBody().write("Challenge added successfully".getBytes());
        httpExchange.getResponseBody().close();
    }
}
