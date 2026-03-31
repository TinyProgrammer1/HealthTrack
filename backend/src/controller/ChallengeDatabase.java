package src.controller;

import src.model.Challenge;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ChallengeDatabase {
    public static final String url = "jdbc:sqlite:fitness.db";

    public static void initialize() {
        String sqlChallenge = """
            CREATE TABLE IF NOT EXISTS Challenge (
                username TEXT NOT NULL,
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                type TEXT NOT NULL,
                completed INTEGER NOT NULL,
                FOREIGN KEY(username) REFERENCES User(username)
            )
        """;

        // sqlMini has the challenges in the challenges
        String sqlMini = """
            CREATE TABLE IF NOT EXISTS ChallengeDay (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                challenge_id INTEGER NOT NULL,
                day INTEGER NOT NULL,
                activity TEXT,
                completed INTEGER NOT NULL,
                FOREIGN KEY(challenge_id) REFERENCES Challenge(id)
            )
        """;

        try (Connection conn = DriverManager.getConnection(url); // connection obj deals with connection to db
             Statement statement = conn.createStatement()) { // writes sql to db
            statement.execute(sqlChallenge); // execute the command
            statement.execute(sqlMini); // execute the command
        } catch (SQLException e) {
            throw new RuntimeException(e); // change these error responses
        }

    }

    public static void addChallenge(Challenge challenge) {
        String sql = "INSERT INTO Challenge (username, type, completed) VALUES (?, ?, ?)";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            stmt.setString(1, challenge.getUsername());
            stmt.setString(2, challenge.getType());
            stmt.setInt(3, challenge.isCompleted() ? 1 : 0);
            stmt.executeUpdate();

            ResultSet keys = stmt.getGeneratedKeys();
            int challengeId = -1;
            if (keys.next()) {
                challengeId = keys.getInt(1);
            }

            generateProgram(challengeId, challenge.getType());

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    private static void generateProgram(int challengeId, String type) {
        List<String> plan = new ArrayList<>();

        if (type.toLowerCase().equals("cardio")){
            plan = List.of(
                    "Jog 20 min", "Rest", "Interval Run 15 min", "Cross-train 30 min", "Rest", "Long run 30 min", "Yoga/Stretch 20 min",
                    "Jog 25 min", "Rest", "Interval Run 20 min", "Cross-train 30 min", "Rest", "Long run 35 min", "Yoga/Stretch 20 min"
            );
        }
        else if (type.toLowerCase().equals("strength")){
            plan = List.of(
                    "Push-ups + Squats", "Rest", "Lunges + Plank", "Deadlift + Row", "Rest", "Bench Press + Shoulder Press", "Core + Stretch",
                    "Pull-ups + Step-ups", "Rest", "Squats + Bicep curls", "Push-ups + Tricep dips", "Rest", "Full body circuit", "Stretch"
            );
        }

        else if (type.toLowerCase().equals("yoga")) {
            plan = List.of(
                    "Sun Salutation", "Rest", "Balance Flow", "Core Strength Yoga", "Rest", "Flexibility Flow", "Rest",
                    "Power Yoga Flow", "Rest", "Hatha Yoga", "Rest", "Yin Yoga", "Flow + Core", "Rest"
                ); }
        else {
                throw new RuntimeException("Unknown type: " + type);}

        insertMini(challengeId, plan);
    }

    private static void insertMini(int challengeId, List<String> plan) {
        String sql = "INSERT INTO ChallengeDay (challenge_id, day, activity, completed) VALUES (?, ?, ?, ?)";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            for (int i = 0; i < plan.size(); i++) {
                stmt.setInt(1, challengeId);
                stmt.setInt(2, i + 1);
                stmt.setString(3, plan.get(i));
                stmt.setInt(4, 0); // not completed
                stmt.executeUpdate();
            }

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    public static List<Challenge> getChallengesByUser(String username) {
        List<Challenge> challenges = new ArrayList<>();
        String sql = "SELECT * FROM Challenge WHERE username = ?";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, username);
            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                Challenge challenge = new Challenge(
                        rs.getString("username"),
                        rs.getString("id"),
                        rs.getString("type"),
                        rs.getInt("completed") != 0);
                challenges.add(challenge);
            }

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }

        return challenges;
    }

    public static List<String> getChallengeMini(int challengeId) {
        List<String> days = new ArrayList<>();
        String sql = "SELECT * FROM ChallengeDay WHERE challenge_id = ? ORDER BY day";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, challengeId);
            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                days.add("Day " + rs.getInt("day") + ": " + rs.getString("activity"));
            }

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }

        return days;
    }
}