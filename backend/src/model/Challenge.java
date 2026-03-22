package src.model;

public class Challenge {

    private String username;
    private String id;
    private String title;
    private String type;
    private boolean completed;
    private Integer unit;

    public Challenge(String username, String id, String title, String type, boolean completed, Integer unit) {
        this.username = username;
        this.id = id;
        this.title = title;
        this.type = type;
        this.completed = completed;
        this.unit = unit;
    }
    public String getUsername() { return username; }
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public String getType() { return type; }
    public boolean isCompleted() { return completed; }
    public Integer getUnit() { return unit; }
}

