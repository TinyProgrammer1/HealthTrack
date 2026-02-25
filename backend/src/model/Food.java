package src.model;

public class Food {
    private int id;
    private String username;
    private String name;
    private String category;
    private double calories;     // per serving
    private int servings;        // how many servings eaten
    private double servingSize;  // example, 100
    private String servingUnit;  // example, "g"
    private String date; // simple string for now


    public Food(String name) {
        this.name = name;
        this.category = "";
        this.calories = 0;
        this.servings = 0;
        this.servingSize = 0;
        this.date = "";
        this.id = 0;
        this.username = "";
        this.servingUnit = "";
    }

    public Food(String name, double calories) {
        this.name = name;
        this.category = "";
        this.calories = calories;
        this.servings = 0;
        this.servingSize = 0;
        this.servingUnit = "";
        this.date = "";
        this.id = 0;
        this.username = "";
    }

    public Food(String username, String name, String category,
                double calories, int servings,
                double servingSize, String servingUnit, String date) {

        this.username = username;
        this.name = name;
        this.category = category;
        this.calories = calories;
        this.servings = servings;
        this.servingSize = servingSize;
        this.servingUnit = servingUnit;
        this.date = date;
    }

    public int getId() { return id; }
    public String getUsername() { return username; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public double getCalories() { return calories; }
    public int getServings() { return servings; }
    public double getServingSize() { return servingSize; }
    public String getServingUnit() { return servingUnit; }
    public String getDate() { return date; }
    public void setId(int id) { this.id = id; }

}
