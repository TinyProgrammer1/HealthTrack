package src.controller;

import src.model.Food;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
// We can use JDBC in java to write sql commands and use sql database


public class FoodDatabase {
    public static final String url = "jdbc:sqlite:fitness.db";

    public static void initialize() {  // create an entry in the db for food items
        String SqlCommand = """
            CREATE TABLE IF NOT EXISTS Food (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                name TEXT NOT NULL,
                category TEXT,
                calories REAL NOT NULL,
                servings INTEGER NOT NULL,
                servingSize REAL,
                servingUnit TEXT,
                date TEXT NOT NULL,
                FOREIGN KEY(username) REFERENCES Users(username) 
            )
        """; // SQL command -> i connect to a genuine user
        try (Connection conn = DriverManager.getConnection(url); // connection obj deals with connection to db
             Statement statement = conn.createStatement()) { // writes sql to db
            statement.execute(SqlCommand); // execute the command
        } catch (SQLException e) {
            throw new RuntimeException(e); // change these error responses
        }

    }

    public static List<Food> getFoodsByUser(String username) { // Give a certain users food
        List<Food> foods = new ArrayList<>();
        String sql = "SELECT * FROM Food WHERE username = ?";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, username);
            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                Food food = new Food(
                        rs.getString("username"),
                        rs.getString("name"),
                        rs.getString("category"),
                        rs.getDouble("calories"),
                        rs.getInt("servings"),
                        rs.getDouble("servingSize"),
                        rs.getString("servingUnit"),
                        rs.getString("date")
                );

                food.setId(rs.getInt("id"));
                foods.add(food);
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return foods;
    }

    public static void addFood(Food food) {

        String sql = """
            INSERT INTO Food (username, name, category, calories, servings, servingSize, servingUnit, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)""";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, food.getUsername());
            stmt.setString(2, food.getName());
            stmt.setString(3, food.getCategory());
            stmt.setDouble(4, food.getCalories());
            stmt.setInt(5, food.getServings());
            stmt.setDouble(6, food.getServingSize());
            stmt.setString(7, food.getServingUnit());
            stmt.setString(8, food.getDate());
            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    public static void updateFood(Food food) {
        String sql = """
        UPDATE Food
        SET username = ?, name = ?, category = ?, calories = ?, servings = ?, servingSize = ?, servingUnit = ?, date = ? WHERE id = ?
        """;

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, food.getUsername());
            stmt.setString(2, food.getName());
            stmt.setString(3, food.getCategory());
            stmt.setDouble(4, food.getCalories());
            stmt.setInt(5, food.getServings());
            stmt.setDouble(6, food.getServingSize());
            stmt.setString(7, food.getServingUnit());
            stmt.setString(8, food.getDate());
            stmt.setInt(9, food.getId()); // IMPORTANT

            stmt.executeUpdate();

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    // deleting or editing this food will need json format

    public static boolean deleteFood(int id) {
        System.out.println("Executing DELETE for ID: " + id);

        String sql = "DELETE FROM Food WHERE id = ?";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, id);
            int rowsAffected = stmt.executeUpdate();
            System.out.println("Rows affected: " + rowsAffected);

            return rowsAffected > 0;

        } catch (SQLException e) {
            return false;
        }
    }
}
