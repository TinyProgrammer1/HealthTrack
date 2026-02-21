package src.controller;

import java.sql.*; // import the library for SQLite found externally
import src.model.User;

public class UserDatabase {
    // connection object manages connection to database
    public static final String url = "jdbc:sqlite:fitness.db";

    public static void initialize() {
        try { Connection conn = DriverManager.getConnection(url);
            Statement stmt = conn.createStatement();

            String sql = """
                CREATE TABLE IF NOT EXISTS Users (
                    username TEXT PRIMARY KEY,
                    password TEXT NOT NULL,
                    height REAL DEFAULT 0,
                    weight REAL DEFAULT 0
                )
            """;
            stmt.executeUpdate(sql); // Talks to data base using SQL
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }

    // public static void deleteTable(Connection conn) throws SQLException {}
    // create is in initialize
    public static User getUser(String username) {
        String sql = "SELECT * FROM Users WHERE username = ?"; // ? is a placeholder

        try {Connection conn = DriverManager.getConnection(url);
            PreparedStatement stmt = conn.prepareStatement(sql); // we use our sql statement
            stmt.setString(1, username); // set the username to what we select
            ResultSet rs = stmt.executeQuery(); // allows us to access the row

            if (rs.next()) {
                User user = new User(rs.getString("username"), rs.getString("password"));
                user.setHeight(rs.getDouble("height"));
                user.setWeight(rs.getDouble("weight"));
                return user;
            }

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
        return null;
    }
    public static void addUser(User user) {
        String username = user.getUsername();
        String password = user.getPassword();
        double height = user.getHeight();
        double weight = user.getWeight();
        String sql = "INSERT into Users (username, password, height, weight) VALUES (?, ?, ?, ?)"; // again no data source to configure error
        try (Connection conn = DriverManager.getConnection("jdbc:sqlite:fitness.db");
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, username);
            stmt.setString(2, password);
            stmt.setDouble(3, height);
            stmt.setDouble(4, weight);

            stmt.executeUpdate(); // updates

        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }
    public static boolean doesUserExist(String user) {
        String sql = "SELECT 1 FROM Users WHERE username = ?";
        try { Connection conn = DriverManager.getConnection(url);
            PreparedStatement statement = conn.prepareStatement(sql);

            statement.setString(1, user); // fill the placeholder
            ResultSet rs = statement.executeQuery(); // run the query -> look more into this
            return rs.next(); // returns true if row exists
        } catch (SQLException e) {
            throw new RuntimeException(e);
        }
    }
    // public static void displayAllUsers() {} //shows our dataBase
    // work on showing users later

}
