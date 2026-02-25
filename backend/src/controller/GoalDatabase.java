package src.controller;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import src.model.Goal;

public class GoalDatabase {

    public static final String url = "jdbc:sqlite:fitness.db";

    // Create table if it doesn't exist
    public static void initialize() {
        String sql = """
            CREATE TABLE IF NOT EXISTS Goals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                text TEXT NOT NULL,
                type TEXT CHECK(type IN ('daily','weekly')),
                completed INTEGER DEFAULT 0,
                date TEXT NOT NULL,
                FOREIGN KEY(username) REFERENCES Users(username)
            )
        """;

        try (Connection conn = DriverManager.getConnection(url);
             Statement stmt = conn.createStatement()) {

            stmt.executeUpdate(sql);

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    // Add a new goal
    public static void addGoal(String username, String text, String type, String date) {
        String sql = "INSERT INTO Goals (username, text, type, date) VALUES (?, ?, ?, ?)";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, username);
            stmt.setString(2, text);
            stmt.setString(3, type);
            stmt.setString(4, date);

            stmt.executeUpdate();

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    // Get all goals for a specific user
    public static List<Goal> getGoalsByUser(String username) {
        List<Goal> goals = new ArrayList<>();
        String sql = "SELECT * FROM Goals WHERE username = ?";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, username);
            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                Goal goal = new Goal(
                        rs.getInt("id"),
                        rs.getString("text"),
                        rs.getString("type"),
                        rs.getInt("completed") == 1,
                        rs.getString("date")
                );
                goals.add(goal);
            }

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }

        return goals;
    }

    // Delete a goal by ID
    public static void deleteGoal(int id) {
        String sql = "DELETE FROM Goals WHERE id = ?";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, id);
            stmt.executeUpdate();

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    // Toggle completion
    public static void toggleGoal(int id) {
        String sql = """
            UPDATE Goals
            SET completed = CASE completed
                WHEN 0 THEN 1
                ELSE 0
            END
            WHERE id = ?
        """;

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, id);
            stmt.executeUpdate();

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }
}
