package src.server;

import com.sun.net.httpserver.HttpServer;
import src.controller.FoodController;
import src.controller.FoodDatabase;
import src.controller.ActivityLogDatabase;
import src.controller.UserController;
import src.controller.HelloController;

import java.io.OutputStream;
import java.net.InetSocketAddress;
import src.controller.UserDatabase;
import src.controller.GoalDatabase;


public class SimpleServer {
    public static void main(String[] args) throws Exception {
        UserDatabase.initialize(); // creates our table
        GoalDatabase.initialize();
        FoodDatabase.initialize();
        ActivityLogDatabase.initialize();

        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);

        // Activities endpoint
        server.createContext("/activities", exchange -> {
            // CORS headers
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            // Handle preflight OPTIONS request
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(200, -1);
                return;
            }

            if (exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                String body = new String(exchange.getRequestBody().readAllBytes());
                String response = src.controller.HelloController.handleAddActivity(body);
                exchange.sendResponseHeaders(200, response.length());
                OutputStream os = exchange.getResponseBody();
                os.write(response.getBytes());
                os.close();
            } else if (exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                String response = src.controller.HelloController.handleGetActivities();
                exchange.sendResponseHeaders(200, response.length());
                OutputStream os = exchange.getResponseBody();
                os.write(response.getBytes());
                os.close();
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        });

        // Register endpoint
        server.createContext("/register", exchange -> {
            // CORS headers
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            // Handle preflight OPTIONS request
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(200, -1);
                return;
            }

            if ("POST".equals(exchange.getRequestMethod())) {
                UserController.register(exchange);
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        });

        // Login endpoint
        server.createContext("/login", exchange -> {
            // CORS headers
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            // Handle preflight OPTIONS request
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(200, -1);
                return;
            }

            if ("POST".equals(exchange.getRequestMethod())) {
                UserController.login(exchange);
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        });

        // User measurements endpoint
        server.createContext("/user/measurements", exchange -> {
            // CORS headers
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            // Handle preflight OPTIONS request
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(200, -1);
                return;
            }

            if ("POST".equals(exchange.getRequestMethod())) {
                UserController.saveMeasurements(exchange);
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        });
    server.createContext("/goals", exchange -> {

    exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
    exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
    exchange.getResponseHeaders().add("Content-Type", "application/json");

    String method = exchange.getRequestMethod();

    try {
        if (method.equalsIgnoreCase("OPTIONS")) {
            exchange.sendResponseHeaders(200, -1);
            return;
        }

        // ✅ ADD GOAL
        else if (method.equalsIgnoreCase("POST")) {

            String body = new String(exchange.getRequestBody().readAllBytes());
            
            // 1. Print the body so we can debug exactly what the frontend sent
            System.out.println("RECEIVED GOAL PAYLOAD: " + body);

            // 2. Safety Net: Check if username even exists before trying to split
            if (!body.contains("\"username\"")) {
                System.out.println("❌ ERROR: Payload is missing the username key!");
                exchange.sendResponseHeaders(400, -1);
                return;
            }

            // 3. Remove spaces between keys and values to make the split() bulletproof
            String cleanBody = body.replaceAll(":\\s*\"", ":\"");

            // 4. Safely parse the data
            String username = cleanBody.split("\"username\":\"")[1].split("\"")[0];
            String text = cleanBody.split("\"text\":\"")[1].split("\"")[0];
            String type = cleanBody.split("\"type\":\"")[1].split("\"")[0];
            String date = cleanBody.split("\"date\":\"")[1].split("\"")[0];

            GoalDatabase.addGoal(username, text, type, date);

            String response = "{\"status\":\"goal added\"}";
            exchange.sendResponseHeaders(200, response.length());
            exchange.getResponseBody().write(response.getBytes());
        }

        // ✅ GET GOALS BY USER
        else if (method.equalsIgnoreCase("GET")) {

            String query = exchange.getRequestURI().getQuery();
            String username = query.split("=")[1];

            var goals = GoalDatabase.getGoalsByUser(username);

            StringBuilder json = new StringBuilder("[");
            for (int i = 0; i < goals.size(); i++) {
                var g = goals.get(i);

                json.append("""
                    {
                      "id": %d,
                      "text": "%s",
                      "type": "%s",
                      "completed": %b,
                      "date": "%s"
                    }
                """.formatted(
                        g.getId(),
                        g.getText(),
                        g.getType(),
                        g.isCompleted(),
                        g.getDate()
                ));

                if (i < goals.size() - 1) json.append(",");
            }
            json.append("]");

            String response = json.toString();
            exchange.sendResponseHeaders(200, response.length());
            exchange.getResponseBody().write(response.getBytes());
        }

        // ✅ DELETE GOAL
        else if (method.equalsIgnoreCase("DELETE")) {

            String query = exchange.getRequestURI().getQuery();
            int id = Integer.parseInt(query.split("=")[1]);

            GoalDatabase.deleteGoal(id);

            String response = "{\"status\":\"goal deleted\"}";
            exchange.sendResponseHeaders(200, response.length());
            exchange.getResponseBody().write(response.getBytes());
        }

        // ✅ TOGGLE GOAL
        else if (method.equalsIgnoreCase("PUT")) {

            String body = new String(exchange.getRequestBody().readAllBytes());
            int id = Integer.parseInt(body.split("\"id\":")[1].split("}")[0]);

            GoalDatabase.toggleGoal(id);

            String response = "{\"status\":\"goal toggled\"}";
            exchange.sendResponseHeaders(200, response.length());
            exchange.getResponseBody().write(response.getBytes());
        }

        exchange.close();

    } catch (Exception e) {
        e.printStackTrace();
        exchange.sendResponseHeaders(500, -1);
    }
    });


        // Food endpoint (changed from /food to /foods to match your frontend)
        server.createContext("/foods", exchange -> {
            // CORS headers
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            // Handle preflight OPTIONS request
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(200, -1);
                return;
            }

            try {
                String method = exchange.getRequestMethod();

                if ("POST".equals(method)) {
                    FoodController.addFood(exchange);

                } else if ("GET".equals(method)) {
                    FoodController.getFood(exchange);


                } else if ("PUT".equals(method)) {
                    FoodController.updateFood(exchange);

                } else if ("DELETE".equals(method)) {
                    // need a meal id
                    String path = exchange.getRequestURI().getPath(); // the uri is smth like /food/id=?
                    String [] parts = path.split("/"); // we split at the slash
                    String foodId = parts[parts.length - 1]; // just grab the id
                    // front end creates this id
                    // fetch(`/api/meals/${mealId}`, {
                    //    method: 'DELETE'
                    //}); we should add a variable to delete food so that we can delete 
                    FoodController.deleteFood(exchange);

                } else {
                    exchange.sendResponseHeaders(405, -1);
                }
            } catch (Exception e) {
                System.err.println("Error in /foods: " + e.getMessage());
                e.printStackTrace();
                String error = "Internal server error";
                exchange.sendResponseHeaders(500, error.length());
                exchange.getResponseBody().write(error.getBytes());
                exchange.getResponseBody().close();
            }
        });

        // Activity Log endpoint
        server.createContext("/activity-log", exchange -> {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
            exchange.getResponseHeaders().add("Content-Type", "application/json");

            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(200, -1);
                return;
            }

            try {
                String method = exchange.getRequestMethod();

                // POST — save a completed activity log entry
                if (method.equalsIgnoreCase("POST")) {
                    String body = new String(exchange.getRequestBody().readAllBytes());

                    String username     = body.split("\"username\":\"")[1].split("\"")[0];
                    String activityName = body.split("\"activityName\":\"")[1].split("\"")[0];
                    String date         = body.split("\"date\":\"")[1].split("\"")[0];
                    int duration        = Integer.parseInt(body.split("\"duration\":")[1].split("[,}]")[0].trim());
                    int calories        = Integer.parseInt(body.split("\"caloriesBurned\":")[1].split("[,}]")[0].trim());
                    int steps           = Integer.parseInt(body.split("\"steps\":")[1].split("[,}]")[0].trim());
                    String notes        = "";
                    if (body.contains("\"notes\":\"")) {
                        notes = body.split("\"notes\":\"")[1].split("\"")[0];
                    }

                    int insertedId = ActivityLogDatabase.addLog(username, activityName, date, duration, calories, steps, notes);

                    String response = "{\"status\":\"logged\",\"id\":" + insertedId + "}";
                    exchange.sendResponseHeaders(200, response.length());
                    exchange.getResponseBody().write(response.getBytes());

                // GET — return weekly summary for a user
                } else if (method.equalsIgnoreCase("GET")) {
                    String query = exchange.getRequestURI().getQuery();
                    String username = query.split("=")[1];

                    int[] summary = ActivityLogDatabase.getWeeklySummary(username);
                    String response = "{\"totalCalories\":%d,\"totalSteps\":%d,\"totalDuration\":%d}"
                        .formatted(summary[0], summary[1], summary[2]);

                    exchange.sendResponseHeaders(200, response.length());
                    exchange.getResponseBody().write(response.getBytes());

                // DELETE — remove a log entry by id
                } else if (method.equalsIgnoreCase("DELETE")) {
                    String query = exchange.getRequestURI().getQuery();
                    int id = Integer.parseInt(query.split("=")[1]);
                    ActivityLogDatabase.deleteLog(id);
                    String response = "{\"status\":\"deleted\"}";
                    exchange.sendResponseHeaders(200, response.length());
                    exchange.getResponseBody().write(response.getBytes());

                } else {
                    exchange.sendResponseHeaders(405, -1);
                }

                exchange.close();
            } catch (Exception e) {
                e.printStackTrace();
                exchange.sendResponseHeaders(500, -1);
            }
        });

        server.start();
        System.out.println("Server running at http://localhost:8080");
        System.out.println("Endpoints:");
        System.out.println("  - GET/POST  http://localhost:8080/activities");
        System.out.println("  - POST      http://localhost:8080/register");
        System.out.println("  - POST      http://localhost:8080/login");
        System.out.println("  - POST      http://localhost:8080/user/measurements");
        System.out.println("  - GET/POST  http://localhost:8080/foods");
        System.out.println("  - GET/POST  http://localhost:8080/activity-log");
    }
}