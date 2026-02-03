package src.controller;

import src.model.User;
import java.util.HashMap; // our database

public class UserDatabase {
    private static final HashMap<String, User> users = new HashMap<>();

    public static boolean doesUserExist(String user) {
        return users.containsKey(user); // return if the user exists
    }

    public static User getUser(String username) { // gets a certain user
        return users.get(username);
    }

    public static void addUser(User user) { // adds users to database
        users.put(user.getUsername(), user);
    }
}
