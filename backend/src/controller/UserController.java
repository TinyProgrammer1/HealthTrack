package src.controller;

import com.sun.net.httpserver.HttpExchange; // client pov
import src.model.User;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.net.URLDecoder;

public class UserController {

    private static String readBody(HttpExchange httpExchange) throws IOException {
        InputStream inputStream = httpExchange.getRequestBody();
        return new String(inputStream.readAllBytes(), StandardCharsets.UTF_8);
    }

    // POST method for /register
    public static void register(HttpExchange httpExchange) throws IOException {
        String body = readBody(httpExchange);
        String[] list = body.split("&");

        String username = URLDecoder.decode(list[0].split("=")[1], StandardCharsets.UTF_8);
        String password = URLDecoder.decode(list[1].split("=")[1], StandardCharsets.UTF_8);

        if (UserDatabase.doesUserExist(username)) {
            httpExchange.sendResponseHeaders(409, 0);
            httpExchange.getResponseBody().write("User already exists".getBytes(StandardCharsets.UTF_8));
            httpExchange.getResponseBody().close();
            return;
        }

        User user = new User(username, password); // create a username based on the info provided
        UserDatabase.addUser(user);

        httpExchange.sendResponseHeaders(200, 0);
        httpExchange.getResponseBody().write("User successfully registered".getBytes(StandardCharsets.UTF_8));
        httpExchange.getResponseBody().close();
    }

    public static void login(HttpExchange httpExchange) throws IOException {
        String body = readBody(httpExchange);
        String[] list = body.split("&");

        String username = URLDecoder.decode(list[0].split("=")[1], StandardCharsets.UTF_8);
        String password = URLDecoder.decode(list[1].split("=")[1], StandardCharsets.UTF_8);

        User user = UserDatabase.getUser(username);

        if (user == null || !user.getPassword().equals(password)) {
            httpExchange.sendResponseHeaders(401, 0);
            httpExchange.getResponseBody().write("Invalid username or password".getBytes(StandardCharsets.UTF_8));
            httpExchange.getResponseBody().close();
            return;
        }
        httpExchange.sendResponseHeaders(200, 0);
        httpExchange.getResponseBody().write("User successfully logged in".getBytes(StandardCharsets.UTF_8));
        httpExchange.getResponseBody().close();
    }
    public static void saveMeasurements(HttpExchange httpExchange) throws IOException {
        String body = readBody(httpExchange);
        String[] list = body.split("&");

        String username = URLDecoder.decode(list[0].split("=")[1], StandardCharsets.UTF_8); // allows for smooth reading
        double height = Double.parseDouble(list[1].split("=")[1]);
        double weight = Double.parseDouble(list[2].split("=")[1]);

        User user = UserDatabase.getUser(username);
        if (user == null) {
            httpExchange.sendResponseHeaders(401, 0);

            httpExchange.getResponseBody().write("User not found".getBytes(StandardCharsets.UTF_8));
            httpExchange.getResponseBody().close();
            return;
        }
        user.setHeight(height);
        user.setWeight(weight);
        httpExchange.sendResponseHeaders(200, 0);
        httpExchange.getResponseBody().write("User measurements successfully saved".getBytes(StandardCharsets.UTF_8));
        httpExchange.getResponseBody().close();
    }

}
