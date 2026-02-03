package src.model;

public class User {
    private String username;
    private String password;
    private double height; // height in centimeters
    private double weight; // weight in kg

    public User(String username, String password) { // User only able to input username and password
        this.username = username;
        this.password = password;
        this.height = 0;
        this.weight = 0;
    }
    public String getUsername() { // getter helper functions
        return username;
    }
    public String getPassword() {
        return password;
    }
    public double getHeight() {
        return height;
    }
    public double getWeight() {
        return weight;
    }
    public void setHeight(double height) { // height and weight mutable
        this.height = height;
    }
    public void setWeight(double weight) {
        this.weight = weight;
    }
}
