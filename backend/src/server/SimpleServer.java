package src.server;

import com.sun.net.httpserver.HttpServer;
import src.controller.FoodController;
import src.controller.FoodDatabase;
import src.controller.UserController;

import java.io.OutputStream;
import java.net.InetSocketAddress;
import src.controller.UserDatabase;


public class SimpleServer {
    public static void main(String[] args) throws Exception {
        UserDatabase.initialize(); // creates our table
        FoodDatabase.initialize();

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

        server.createContext("/food", exchange -> { // created endpoints for food
                    exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
                    if ("POST".equals(exchange.getRequestMethod())) {
                        FoodController.addFood(exchange);
                    } else if ("GET".equals(exchange.getRequestMethod())) {
                        FoodController.getFood(exchange);
                    } else {
                        exchange.sendResponseHeaders(405, -1);
                    }
                });

        server.start();
        System.out.println("Server running at http://localhost:8080");
    }

}