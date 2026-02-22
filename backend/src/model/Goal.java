package src.model;

public class Goal {

    private int id;
    private String text;
    private String type;
    private boolean completed;
    private String date;

    public Goal(int id, String text, String type, boolean completed, String date) {
        this.id = id;
        this.text = text;
        this.type = type;
        this.completed = completed;
        this.date = date;
    }

    public int getId() { return id; }
    public String getText() { return text; }
    public String getType() { return type; }
    public boolean isCompleted() { return completed; }
    public String getDate() { return date; }
}
