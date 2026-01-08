package genomic.project.sma.model;

import java.io.Serializable;

public class FileInfo implements Serializable {
    private String id;
    private double size;     // in GB
    private double freq;     // Access frequency (0.0 - 1.0)
    private String tier;     // SSD, HDD, ARCHIVE
    private int age;         // Days old

    public FileInfo() {}

    public FileInfo(String id, double size, double freq, String tier, int age) {
        this.id = id;
        this.size = size;
        this.freq = freq;
        this.tier = tier;
        this.age = age;
    }
    // Getters/Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public double getSize() { return size; }
    public void setSize(double size) { this.size = size; }
    public double getFreq() { return freq; }
    public void setFreq(double freq) { this.freq = freq; }
    public String getTier() { return tier; }
    public void setTier(String tier) { this.tier = tier; }
    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }
}