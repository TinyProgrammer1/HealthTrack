package src.controller;

import java.sql.*;

public class ActivityLogDatabase {

    public static final String url = "jdbc:sqlite:fitness.db";

    public static void initialize() {
        String sql = """
            CREATE TABLE IF NOT EXISTS ActivityLog (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                activity_name TEXT NOT NULL,
                date TEXT NOT NULL,
                duration INTEGER NOT NULL DEFAULT 0,
                calories_burned INTEGER NOT NULL DEFAULT 0,
                steps INTEGER NOT NULL DEFAULT 0,
                notes TEXT DEFAULT '',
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

    // Returns the auto-generated row ID so the frontend can store it for deletion
    public static int addLog(String username, String activityName, String date, int duration, int caloriesBurned, int steps, String notes) {
        String sql = "INSERT INTO ActivityLog (username, activity_name, date, duration, calories_burned, steps, notes) VALUES (?, ?, ?, ?, ?, ?, ?)";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setString(1, username);
            stmt.setString(2, activityName);
            stmt.setString(3, date);
            stmt.setInt(4, duration);
            stmt.setInt(5, caloriesBurned);
            stmt.setInt(6, steps);
            stmt.setString(7, notes != null ? notes : "");
            stmt.executeUpdate();
            ResultSet keys = stmt.getGeneratedKeys();
            if (keys.next()) return keys.getInt(1);
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return -1;
    }

    public static void deleteLog(int id) {
        String sql = "DELETE FROM ActivityLog WHERE id = ?";
        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    // Returns [totalCalories, totalSteps, totalDuration] for the last 7 days
    public static int[] getWeeklySummary(String username) {
        String sql = """
            SELECT
                COALESCE(SUM(calories_burned), 0) AS total_calories,
                COALESCE(SUM(steps), 0) AS total_steps,
                COALESCE(SUM(duration), 0) AS total_duration
            FROM ActivityLog
            WHERE username = ?
              AND date >= date('now', '-6 days')
        """;

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, username);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return new int[]{
                    rs.getInt("total_calories"),
                    rs.getInt("total_steps"),
                    rs.getInt("total_duration")
                };
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return new int[]{0, 0, 0};
    }
}
