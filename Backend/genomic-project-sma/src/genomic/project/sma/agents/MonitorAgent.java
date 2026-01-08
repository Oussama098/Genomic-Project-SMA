package genomic.project.sma.agents;

import jade.core.Agent;
import jade.core.behaviours.CyclicBehaviour;
import jade.core.behaviours.TickerBehaviour;
import jade.lang.acl.ACLMessage;

import genomic.project.sma.model.FileInfo;
import genomic.project.sma.model.JobInfo;
import genomic.project.sma.utils.*;

import java.util.*;

public class MonitorAgent extends Agent {

    /* ================= CONFIGURATION ================= */
    private DashboardServer dashboardServer;
    private static final boolean BASELINE_MODE = false;
    // false = RL actif | true = baseline statique

    /* ================= DATA ================= */
    private List<FileInfo> files = new ArrayList<>();
    private List<JobInfo> jobs = new ArrayList<>();
    private Random rnd = new Random(42);

    private FileInfo lastFile;
    private JobInfo lastJob;

    /* ================= METRICS ================= */
    private double totalStorageReward = 0.0;
    private double totalResourceReward = 0.0;
    private int step = 0;

    @Override
    protected void setup() {
        System.out.println("✅ MonitorAgent started | BASELINE_MODE=" + BASELINE_MODE);
        dashboardServer = new DashboardServer(8080);
        dashboardServer.start();

        try {
            files = DatasetLoader.loadFiles("src\\data\\files.csv");
            jobs  = DatasetLoader.loadJobs("src\\data\\jobs.csv");
            System.out.println("📂 Files loaded: " + files.size());
            System.out.println("🧬 Jobs loaded : " + jobs.size());
            
        } catch (Exception e) {
            e.printStackTrace();
            doDelete();
            return;
        }

        /* =================================================
           1️⃣ Génération du trafic
           ================================================= */
        addBehaviour(new TickerBehaviour(this, 5000) {
            @Override
            protected void onTick() {

                lastFile = files.get(rnd.nextInt(files.size()));
                lastJob  = jobs.get(rnd.nextInt(jobs.size()));

                if (BASELINE_MODE) {
                    runBaselineStorage(lastFile);
                    runBaselineResource(lastJob);
                } else {
                    sendToAgents();
                }

                step++;
                Map<String, Object> data = new HashMap<>();
                data.put("step", step);
                data.put("storageReward", totalStorageReward);
                data.put("resourceReward", totalResourceReward);
                // Optional: Send a status message
                data.put("status", "Running");
                String json = JsonUtils.toJson(data);
                dashboardServer.broadcastUpdate(json);
                ExperimentLogger.log(step, totalStorageReward, totalResourceReward);
            }
            
            
        });
                

        /* =================================================
           2️⃣ Réception des décisions RL + rewards
           ================================================= */
        addBehaviour(new CyclicBehaviour() {
            @Override
            public void action() {

                if (BASELINE_MODE) {
                    block();
                    return;
                }

                ACLMessage msg = receive();
                if (msg == null) {
                    block();
                    return;
                }

                /* ---------- STORAGE ---------- */
                if (msg.getContent().startsWith("RESULT_STORAGE|")) {
                    String[] parts = msg.getContent().split("\\|");
                    String decision = parts[1];

                    // Create a data object for the file inventory
                    Map<String, Object> storageUpdate = new HashMap<>();
                    storageUpdate.put("type", "STORAGE_INVENTORY");
                    storageUpdate.put("fileId", lastFile.getId());
                    storageUpdate.put("size", lastFile.getSize());
                    storageUpdate.put("tier", decision); 

                    dashboardServer.broadcastUpdate(JsonUtils.toJson(storageUpdate));
                }

                /* ---------- RESOURCE ---------- */
                else if (msg.getContent().startsWith("RESULT_RESOURCE")) {
                    String decision = msg.getContent().split("\\|")[1];
                    double r = computeResourceReward(lastJob, decision);
                    totalResourceReward += r;
                    sendReward("rlResource", r);

                    System.out.println("🧠 RESOURCE | " + lastJob.getJobId()
                            + " -> " + decision + " | r=" + r);
                }
            }
        });
    }
    
    @Override
    protected void takeDown(){
        try {
            if (dashboardServer != null) {
                dashboardServer.stop();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        System.out.println("MonitorAgent terminated.");
    }

    /* ================= RL MODE ================= */

    private void sendToAgents() {

        ACLMessage fMsg = new ACLMessage(ACLMessage.INFORM);
        fMsg.addReceiver(getAID("storage"));
        fMsg.setOntology("FILE_INFO");
        fMsg.setContent(JsonUtils.toJson(lastFile));
        send(fMsg);

        ACLMessage jMsg = new ACLMessage(ACLMessage.INFORM);
        jMsg.addReceiver(getAID("allocator"));
        jMsg.setOntology("JOB_INFO");
        jMsg.setContent(JsonUtils.toJson(lastJob));
        send(jMsg);
    }

    private void sendReward(String agentName, double reward) {
        ACLMessage rMsg = new ACLMessage(ACLMessage.INFORM);
        rMsg.addReceiver(getAID(agentName));
        rMsg.setOntology("REWARD");
        rMsg.setContent(String.valueOf(reward));
        send(rMsg);
    }

    /* ================= BASELINE MODE ================= */

    private void runBaselineStorage(FileInfo f) {

        String decision;
        if (f.getFreq() > 0.7) decision = "SSD";
        else if (f.getFreq() < 0.2) decision = "ARCHIVE";
        else decision = "HDD";

        double r = computeStorageReward(f, decision);
        totalStorageReward += r;

        System.out.println("[BASELINE][STORAGE] " + f.getId()
                + " -> " + decision + " | r=" + r);
    }

    private void runBaselineResource(JobInfo j) {

        String decision;
        if (j.getPriority() >= 4) decision = "CPU_8_RAM_16";
        else if (j.getPriority() <= 2) decision = "CPU_2_RAM_4";
        else decision = "CPU_4_RAM_8";

        double r = computeResourceReward(j, decision);
        totalResourceReward += r;

        System.out.println("[BASELINE][RESOURCE] " + j.getJobId()
                + " -> " + decision + " | r=" + r);
    }

    /* ================= REWARD FUNCTIONS ================= */

    private double computeStorageReward(FileInfo f, String decision) {

        double reward = 0.0;

        // Hot data
        if (f.getFreq() > 0.7 && decision.equals("SSD")) reward += 1.0;
        else if (f.getFreq() > 0.7 && !decision.equals("SSD")) reward -= 1.0;

        // Cold data
        if (f.getFreq() < 0.2 && decision.equals("ARCHIVE")) reward += 1.0;
        else if (f.getFreq() < 0.2 && decision.equals("SSD")) reward -= 1.0;

        // Explicit penalty: HOT -> HDD
        if (f.getFreq() > 0.7 && decision.equals("HDD")) reward -= 0.5;

        // Size penalty
        if (f.getSize() > 100 && decision.equals("SSD")) reward -= 0.5;

        // Migration cost
        if (!decision.equals(f.getTier())) reward -= 0.2;

        // Stability bonus
        if (f.getFreq() > 0.7 &&
            decision.equals("SSD") &&
            f.getTier().equals("SSD")) {
            reward += 0.3;
        }

        return reward;
    }

    private double computeResourceReward(JobInfo j, String decision) {

        double reward = 0.0;

        if (j.getPriority() >= 4 && decision.contains("CPU_8")) reward += 1.0;
        else if (j.getPriority() >= 4) reward -= 1.0;

        if (j.getPriority() <= 2 && decision.contains("CPU_2")) reward += 0.5;
        else if (j.getPriority() <= 2 && decision.contains("CPU_8")) reward -= 0.5;

        return reward;
    }
    
    
}
