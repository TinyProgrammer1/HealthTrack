package src.server;

import com.sun.net.httpserver.HttpServer;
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

        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);
        server.createContext("/activities", exchange -> {

            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");

            if (exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                String body = new String(exchange.getRequestBody().readAllBytes());

                String response = src.controller.HelloController.handleAddActivity(body);
                exchange.sendResponseHeaders(200, response.length());

                OutputStream os = exchange.getResponseBody();
                os.write(response.getBytes());
                os.close();
            }else if (exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                String response = src.controller.HelloController.handleGetActivities();
                exchange.sendResponseHeaders(200, response.length());

                OutputStream os = exchange.getResponseBody();
                os.write(response.getBytes());
                os.close();
            }
        });

        server.createContext("/register", exchange -> {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            if ("POST".equals(exchange.getRequestMethod())) {
                UserController.register(exchange);
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        });

        server.createContext("/login", exchange -> {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            if ("POST".equals(exchange.getRequestMethod())) {
                UserController.login(exchange);
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        });

        server.createContext("/user/measurements", exchange -> {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            if ("POST".equals(exchange.getRequestMethod())) {
                UserController.saveMeasurements(exchange);
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        });
    server.createContext("/goals", exchange -> {

    exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
    exchange.getResponseHeaders().add("Content-Type", "application/json");

    String method = exchange.getRequestMethod();

    try {

        // ✅ ADD GOAL
        if (method.equalsIgnoreCase("POST")) {

            String body = new String(exchange.getRequestBody().readAllBytes());

            // VERY simple manual JSON parsing
            String username = body.split("\"username\":\"")[1].split("\"")[0];
            String text = body.split("\"text\":\"")[1].split("\"")[0];
            String type = body.split("\"type\":\"")[1].split("\"")[0];
            String date = body.split("\"date\":\"")[1].split("\"")[0];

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


        server.start();
        System.out.println("Server running at http://localhost:8080");
    }

}