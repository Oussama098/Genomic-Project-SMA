package genomic.project.sma.model;

import java.io.Serializable;

public class JobInfo implements Serializable {
    private String jobId;
    private int priority;      // 1-5
    private int estTime;       // Estimated duration
    private String sequencingType; // e.g., WGS, WES, RNA-Seq
    private String analysisStep;   // e.g., ALIGNMENT, CALLING

    public JobInfo() {}

    public JobInfo(String jobId, int priority, int estTime, String sequencingType, String analysisStep) {
        this.jobId = jobId;
        this.priority = priority;
        this.estTime = estTime;
        this.sequencingType = sequencingType;
        this.analysisStep = analysisStep;
    }
    // Getters/Setters
    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }
    public int getPriority() { return priority; }
    public void setPriority(int priority) { this.priority = priority; }
    public int getEstTime() { return estTime; }
    public void setEstTime(int estTime) { this.estTime = estTime; }
    public String getSequencingType() { return sequencingType; }
    public void setSequencingType(String sequencingType) { this.sequencingType = sequencingType; }
    public String getAnalysisStep() { return analysisStep; }
    public void setAnalysisStep(String analysisStep) { this.analysisStep = analysisStep; }
}