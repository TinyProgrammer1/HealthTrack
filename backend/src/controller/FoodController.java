package src.controller;
import com.sun.net.httpserver.HttpExchange;
import src.model.Food;
import src.model.User;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.net.URLDecoder;
import java.util.List;

public class FoodController {
    private static String readBody(HttpExchange httpExchange) throws IOException {
        return new String(httpExchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    // This is for post inside server
    public static void addFood(HttpExchange httpExchange) throws IOException {
        String body = readBody(httpExchange);
        String[] list = body.split("&");

        String username = URLDecoder.decode(list[0].split("=")[1], StandardCharsets.UTF_8); //decoder helps us split the string
        String name = URLDecoder.decode(list[1].split("=")[1], StandardCharsets.UTF_8);
        String category = URLDecoder.decode(list[2].split("=")[1], StandardCharsets.UTF_8);
        double calories = Double.parseDouble(list[3].split("=")[1]);
        int servings = Integer.parseInt(list[4].split("=")[1]);
        double servingSize = Double.parseDouble(list[5].split("=")[1]);
        String servingUnit = URLDecoder.decode(list[6].split("=")[1], StandardCharsets.UTF_8);
        String date = URLDecoder.decode(list[7].split("=")[1], StandardCharsets.UTF_8);

        Food food = new Food(username, name, category, calories, servings, servingSize, servingUnit, date);

        FoodDatabase.addFood(food);

        httpExchange.sendResponseHeaders(200, 0);
        httpExchange.getResponseBody().write("Food added successfully".getBytes());
        httpExchange.getResponseBody().close();
    }

    //Now to write a method for when the method is GET
    public static void getFood(HttpExchange httpExchange) throws IOException {
        String body = httpExchange.getRequestURI().getQuery();
        String username = body.split("=")[1];

        List<Food> foods = FoodDatabase.getFoodsByUser(username);
        StringBuilder sb = new StringBuilder();
        for (Food food : foods) {
            sb.append(food.getName()).append(" -> ").append(food.getCalories()).append(" cal\n");
        }
        httpExchange.sendResponseHeaders(200, sb.length());
        httpExchange.getResponseBody().write(sb.toString().getBytes(StandardCharsets.UTF_8));
        httpExchange.getResponseBody().close();
    }

}
