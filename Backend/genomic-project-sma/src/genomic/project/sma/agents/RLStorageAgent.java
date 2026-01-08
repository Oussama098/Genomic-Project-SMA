package genomic.project.sma.agents;


import jade.core.Agent;
import jade.core.behaviours.CyclicBehaviour;
import jade.lang.acl.ACLMessage;
import genomic.project.sma.model.FileInfo;
import genomic.project.sma.utils.*;
import com.fasterxml.jackson.core.type.TypeReference;
import java.util.*;

public class RLStorageAgent extends Agent {
    private Map<String, Map<String, Double>> Q = new HashMap<>();
    private List<String> ACTIONS = Arrays.asList("SSD", "HDD", "ARCHIVE");
    private Random rnd = new Random();
    
    // Q-Learning Params
    private double alpha = 0.1, gamma = 0.9, epsilon = 0.1;
    private String lastState = null, lastAction = null;
    
    private static final String Q_FILE = "src\\jsonFiles\\qtable_storage.json";

    @Override
    protected void setup() {
        System.out.println("RLStorageAgent ready.");
        loadQTable(); // Load memory

        addBehaviour(new CyclicBehaviour() {
            @Override
            public void action() {
                ACLMessage msg = receive();
                if (msg != null) {
                    if ("STORAGE_REQUEST".equals(msg.getOntology())) {
                        FileInfo file = JsonUtils.fromJson(msg.getContent(), FileInfo.class);
                        String state = discretize(file);
                        String action = chooseAction(state);

                        // --- ADD THIS LOGIC ---
                        String reason = String.format(
                            "Agent RLStorage observed [Freq: %.2f, Size: %.1fGB]. State: %s. Action: %s.",
                            file.getFreq(), file.getSize(), state, action
                        );

                        // Send both decision and reason back to Monitor (via StorageAgent)
                        ACLMessage res = msg.createReply();
                        res.setOntology("STORAGE_DECISION");
                        // We use a separator | to send both bits of info
                        res.setContent(action + "|" + reason); 
                        send(res);
                    } 
                    else if ("REWARD".equals(msg.getOntology())) {
                        double reward = Double.parseDouble(msg.getContent());
                        if (lastState != null) {
                            updateQ(lastState, lastAction, reward);
                            saveQTable(); // Auto-save on learn
                        }
                    }
                } else {
                    block();
                }
            }
        });
    }

    private String discretize(FileInfo f) {
        String hot = (f.getFreq() > 0.7) ? "HOT" : "COLD";
        String size = (f.getSize() > 50) ? "BIG" : "SMALL";
        return hot + "_" + size + "_" + f.getTier();
    }

    private String chooseAction(String s) {
        initQ(s);
        if (rnd.nextDouble() < epsilon) return ACTIONS.get(rnd.nextInt(ACTIONS.size()));
        return Q.get(s).entrySet().stream().max(Map.Entry.comparingByValue()).get().getKey();
    }

    private void updateQ(String s, String a, double r) {
        initQ(s);
        double old = Q.get(s).get(a);
        Q.get(s).put(a, old + alpha * (r - old));
    }

    private void initQ(String s) {
        if (!Q.containsKey(s)) {
            Map<String, Double> m = new HashMap<>();
            for (String a : ACTIONS) m.put(a, 0.0);
            Q.put(s, m);
        }
    }

    private void saveQTable() { JsonUtils.saveToFile(Q_FILE, Q); }
    private void loadQTable() {
        Map<String, Map<String, Double>> loaded = JsonUtils.loadFromFile(Q_FILE, new TypeReference<Map<String, Map<String, Double>>>(){});
        if (loaded != null) Q = loaded;
    }
}