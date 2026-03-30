package src.server;

import src.model.TrainingData;
import src.controller.UserDatabase;

import java.sql.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class TrainingDataService {

    private static final String URL = "jdbc:sqlite:fitness.db";

    // ✅ Initialize table
    public static void initialize() {
        String sql = """
            CREATE TABLE IF NOT EXISTS activities (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userID TEXT NOT NULL,
                activityName TEXT NOT NULL,
                activityType TEXT,
                durationMinutes INTEGER,
                caloriesBurned INTEGER,
                date TEXT,
                FOREIGN KEY(userID) REFERENCES Users(username)
            )
        """;

        try (Connection conn = DriverManager.getConnection(URL);
             Statement stmt = conn.createStatement()) {

            stmt.executeUpdate(sql);

        } catch (SQLException e) {
            throw new RuntimeException("Failed to create activities table", e);
        }
    }

    // ✅ Add activity to DB
    public static boolean addTrainingData(TrainingData data) {

        String sql = """
            INSERT INTO activities 
            (userID, activityName, activityType, durationMinutes, caloriesBurned, date)
            VALUES (?, ?, ?, ?, ?, ?)
        """;

        try (Connection conn = DriverManager.getConnection(URL);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, data.getUserId());
            stmt.setString(2, data.getActivityName());
            stmt.setString(3, data.getActivityType());
            stmt.setInt(4, data.getDurationMinutes());
            stmt.setInt(5, data.getCaloriesBurned());
            stmt.setString(6, data.getDate().toString());

            stmt.executeUpdate();
            return true;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    // ✅ Get all activities for a user
    public static List<TrainingData> getTrainingDataByUser(String userID) {

        List<TrainingData> list = new ArrayList<>();

        String sql = "SELECT * FROM activities WHERE userId = ?";

        try (Connection conn = DriverManager.getConnection(URL);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, userID);

            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                TrainingData data = new TrainingData(
                        rs.getString("userID"),
                        rs.getString("activityName"),
                        rs.getString("activityType"),
                        rs.getInt("durationMinutes"),
                        rs.getInt("caloriesBurned"),
                        LocalDate.parse(rs.getString("date"))
                );

                list.add(data);
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return list;
    }

    // ✅ Get activities in date range
    public static List<TrainingData> getTrainingDataByDateRange(
            String userID, LocalDate startDate, LocalDate endDate) {

        List<TrainingData> list = new ArrayList<>();

        String sql = """
            SELECT * FROM activities 
            WHERE userID = ? AND date BETWEEN ? AND ?
        """;

        try (Connection conn = DriverManager.getConnection(URL);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, userID);
            stmt.setString(2, startDate.toString());
            stmt.setString(3, endDate.toString());

            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                TrainingData data = new TrainingData(
                        rs.getString("userID"),
                        rs.getString("activityName"),
                        rs.getString("activityType"),
                        rs.getInt("durationMinutes"),
                        rs.getInt("caloriesBurned"),
                        LocalDate.parse(rs.getString("date"))
                );

                list.add(data);
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return list;
    }
}