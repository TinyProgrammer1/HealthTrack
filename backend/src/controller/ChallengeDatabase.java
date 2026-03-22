package src.controller;

import src.model.Challenge;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
// We can use JDBC in java to write sql commands and use sql database


public class ChallengeDatabase {
    public static final String url = "jdbc:sqlite:fitness.db";

    public static void initialize() {  // create an entry in the db for challenges
        String SqlCommand = """
            CREATE TABLE IF NOT EXISTS Challenge (
                id TEXT NOT NULL,
                username TEXT NOT NULL,
                title TEXT NOT NULL,
                type TEXT NOT NULL,
                completed REAL NOT NULL,
                unit INTEGER PRIMARY KEY AUTOINCREMENT,
                FOREIGN KEY(username) REFERENCES Challenge(username) 
            )
        """; // SQL command -> i connect to a genuine user
        try (Connection conn = DriverManager.getConnection(url); // connection obj deals with connection to db
             Statement statement = conn.createStatement()) { // writes sql to db
            statement.execute(SqlCommand); // execute the command
        } catch (SQLException e) {
            throw new RuntimeException(e); // change these error responses
        }

    }

    public static List<Challenge> getChallengessByUser(String username) { // Give a certain users challenges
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
                        rs.getString("title"),
                        rs.getString("type"),
                        rs.getBoolean("completed"),
                        rs.getInt("unit")
                );

                challenge.setId(rs.getString("id"));
                challenges.add(challenge);
            }
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return challenges;
    }

    public static void addChallenge(Challenge challenge) {

        String sql = """
            INSERT INTO Challenge (username, id, title, type, completed, unit) VALUES (?, ?, ?, ?, ?, ?, ?, ?)""";

        try (Connection conn = DriverManager.getConnection(url);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, challenge.getUsername());
            stmt.setString(2, challenge.getId());
            stmt.setString(3, challenge.getTitle());
            stmt.setString(4, challenge.getType());
            stmt.setBoolean(5, challenge.isCompleted());
            stmt.setInt(6, challenge.getUnit());
            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    // deleting or editing this food will need json format

    // public static void updateFood(Food food) {}
    //public static void deleteFood(String name) {}
}
