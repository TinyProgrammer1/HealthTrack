package src.controller;
import com.sun.net.httpserver.HttpExchange;
import src.model.Food;
import src.model.User;
import java.util.ArrayList;
import java.util.List;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.net.URLDecoder;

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
    // Updated getFood method with date filtering
    public static void getFood(HttpExchange httpExchange) throws IOException {
        String query = httpExchange.getRequestURI().getQuery();
        String[] params = query.split("&");

        String username = null;
        String dateParam = null;

        // Parse ALL parameters
        for (String param : params) {
            String[] keyValue = param.split("=");
            if (keyValue.length < 2) continue;

            if (keyValue[0].equals("username")) {
                username = keyValue[1];
            } else if (keyValue[0].equals("date")) {
                dateParam = keyValue[1];
            }
        }

        System.out.println("GET /foods - username: " + username + ", date: " + dateParam);

        if (username == null) {
            httpExchange.sendResponseHeaders(400, 0);
            httpExchange.getResponseBody().write("Username required".getBytes());
            httpExchange.getResponseBody().close();
            return;
        }

        // Get ALL foods for the user
        List<Food> allFoods = FoodDatabase.getFoodsByUser(username);

        // Filter by date if provided
        List<Food> filteredFoods;
        if (dateParam != null && !dateParam.isEmpty()) {
            filteredFoods = new ArrayList<>();
            for (Food food : allFoods) {
                if (dateParam.equals(food.getDate())) {
                    filteredFoods.add(food);
                }
            }
            System.out.println("Filtered to " + filteredFoods.size() + " foods for date: " + dateParam);
        } else {
            filteredFoods = allFoods;
            System.out.println("No date filter, returning all " + filteredFoods.size() + " foods");
        }

        // Convert to JSON
        StringBuilder json = new StringBuilder("[");
        for (int i = 0; i < filteredFoods.size(); i++) {
            Food food = filteredFoods.get(i);
            json.append("{")
                    .append("\"id\":").append(food.getId()).append(",")
                    .append("\"name\":\"").append(food.getName()).append("\",")
                    .append("\"category\":\"").append(food.getCategory()).append("\",")
                    .append("\"calories\":").append(food.getCalories()).append(",")
                    .append("\"servings\":").append(food.getServings()).append(",")
                    .append("\"date\":\"").append(food.getDate()).append("\"")
                    .append("}");
            if (i < filteredFoods.size() - 1) {
                json.append(",");
            }
        }
        json.append("]");

        // Send response
        httpExchange.getResponseHeaders().set("Content-Type", "application/json");
        httpExchange.sendResponseHeaders(200, json.length());
        httpExchange.getResponseBody().write(json.toString().getBytes(StandardCharsets.UTF_8));
        httpExchange.getResponseBody().close();
    }

    public static void updateFood(HttpExchange httpExchange) throws IOException {
        String body = readBody(httpExchange);
        String[] list = body.split("&");

        int id = Integer.parseInt(list[0].split("=")[1]);
        String username = URLDecoder.decode(list[1].split("=")[1], StandardCharsets.UTF_8);
        String name = URLDecoder.decode(list[2].split("=")[1], StandardCharsets.UTF_8);
        String category = URLDecoder.decode(list[3].split("=")[1], StandardCharsets.UTF_8);
        double calories = Double.parseDouble(list[4].split("=")[1]);
        int servings = Integer.parseInt(list[5].split("=")[1]);
        double servingSize = Double.parseDouble(list[6].split("=")[1]);
        String servingUnit = URLDecoder.decode(list[7].split("=")[1], StandardCharsets.UTF_8);
        String date = URLDecoder.decode(list[8].split("=")[1], StandardCharsets.UTF_8);

        Food food = new Food(username, name, category, calories, servings, servingSize, servingUnit, date);
        food.setId(id); // VERY IMPORTANT

        FoodDatabase.updateFood(food);

        httpExchange.sendResponseHeaders(200, 0);
        httpExchange.getResponseBody().write("Food updated successfully".getBytes());
        httpExchange.getResponseBody().close();
    }

    // DELETE food
    public static void deleteFood(HttpExchange httpExchange) throws IOException {
        System.out.println("🔥 deleteFood() CALLED");

        String uri = httpExchange.getRequestURI().getPath();
        String [] path = uri.split("/");

        // error check
        if (path.length < 3) {
            String response = "Food not found";
            httpExchange.sendResponseHeaders(400, response.getBytes().length);
            httpExchange.getResponseBody().write(response.getBytes());
            httpExchange.getResponseBody().close();
            return;
        }

        try {
            int id = Integer.parseInt(path[path.length - 1]);

            System.out.println("Deleting ID from URL: " + id);

            boolean deleted = FoodDatabase.deleteFood(id);

            System.out.println("Was deleted? " + deleted);

            if (deleted) {
                String response = "Food deleted successfully";
                httpExchange.sendResponseHeaders(200, response.getBytes().length);
                httpExchange.getResponseBody().write(response.getBytes());
            } else {
                String response = "Food not found";
                httpExchange.sendResponseHeaders(400, response.getBytes().length);
                httpExchange.getResponseBody().write(response.getBytes());
            }
        } catch (NumberFormatException e) {
            String response = "Invalid ID";
            httpExchange.sendResponseHeaders(401, response.getBytes().length);
            httpExchange.getResponseBody().write(response.getBytes());
        }
        httpExchange.getResponseBody().close();

/***
        if (query == null || !query.contains("id=")) { // might have to adjust this
            httpExchange.sendResponseHeaders(400, 0);
            httpExchange.getResponseBody().write("ID required".getBytes());
            httpExchange.getResponseBody().close();
            return;
        }

        int id = Integer.parseInt(query.split("=")[1]);

        FoodDatabase.deleteFood(id);

        httpExchange.sendResponseHeaders(200, 0);
        httpExchange.getResponseBody().write("Food deleted successfully".getBytes());
        httpExchange.getResponseBody().close(); ***/
    }
}
