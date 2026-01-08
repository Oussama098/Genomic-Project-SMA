package genomic.project.sma.agents;


import jade.core.Agent;
import jade.core.behaviours.CyclicBehaviour;
import jade.lang.acl.ACLMessage;

import genomic.project.sma.model.JobInfo;
import genomic.project.sma.utils.JsonUtils;

import com.fasterxml.jackson.core.type.TypeReference;

import java.util.*;

public class RLResourceAgent extends Agent {

    private Map<String, Map<String, Double>> Q = new HashMap<>();
    private final List<String> ACTIONS = Arrays.asList("CPU_2_RAM_4", "CPU_4_RAM_8", "CPU_8_RAM_16");
    private final Random rnd = new Random(42);

    // Q-Learning Params
    private final double alpha = 0.1;
    private final double epsilon = 0.1;

    private String lastState = null;
    private String lastAction = null;

    private static final String Q_FILE = "src\\jsonFiles\\qtable_resource.json";

    @Override
    protected void setup() {
        System.out.println("RLResourceAgent ready (ENRICHED STATE).");
        loadQTable();

        addBehaviour(new CyclicBehaviour() {
            @Override
            public void action() {
                ACLMessage msg = receive();
                if (msg == null) {
                    block();
                    return;
                }

                if ("RESOURCE_REQUEST".equals(msg.getOntology())) {
                    JobInfo job = JsonUtils.fromJson(msg.getContent(), JobInfo.class);
                    String state = discretize(job);
                    String action = chooseAction(state);

                    lastState = state;
                    lastAction = action;

                    ACLMessage reply = msg.createReply();
                    reply.setPerformative(ACLMessage.INFORM);
                    reply.setOntology("RESOURCE_DECISION");
                    reply.setContent(action);
                    send(reply);
                }
                else if ("REWARD".equals(msg.getOntology())) {
                    double reward = Double.parseDouble(msg.getContent());
                    if (lastState != null && lastAction != null) {
                        updateQ(lastState, lastAction, reward);
                        saveQTable();
                    }
                }
            }
        });
    }

    // État enrichi: type (HEAVY/LIGHT) + priorité (HIGH/LOW) + temps (LONG/SHORT)
    private String discretize(JobInfo j) {
        String type = "WGS".equalsIgnoreCase(j.getSequencingType()) ? "HEAVY" : "LIGHT";
        String prio = (j.getPriority() >= 4) ? "HIGH" : "LOW";
        String time = (j.getEstTime() > 30) ? "LONG" : "SHORT";
        return type + "_" + prio + "_" + time;
    }

    private String chooseAction(String s) {
        initQ(s);
        if (rnd.nextDouble() < epsilon) {
            return ACTIONS.get(rnd.nextInt(ACTIONS.size()));
        }
        return Q.get(s).entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .get()
                .getKey();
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

    private void saveQTable() {
        JsonUtils.saveToFile(Q_FILE, Q);
    }

    private void loadQTable() {
        Map<String, Map<String, Double>> loaded =
                JsonUtils.loadFromFile(Q_FILE,
                        new TypeReference<Map<String, Map<String, Double>>>() {});
        if (loaded != null) Q = loaded;
    }
}
