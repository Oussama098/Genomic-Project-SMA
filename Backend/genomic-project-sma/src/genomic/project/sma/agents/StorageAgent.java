package genomic.project.sma.agents;


import jade.core.Agent;
import jade.core.behaviours.CyclicBehaviour;
import jade.lang.acl.ACLMessage;
import genomic.project.sma.model.FileInfo;
import genomic.project.sma.utils.JsonUtils;

public class StorageAgent extends Agent {
    @Override
    protected void setup() {
        System.out.println("StorageAgent ready.");
        addBehaviour(new CyclicBehaviour() {
            @Override
            public void action() {
                ACLMessage msg = receive();
                if (msg != null) {
                    if ("FILE_INFO".equals(msg.getOntology())) {
                        // Ask Brain for decision
                        FileInfo file = JsonUtils.fromJson(msg.getContent(), FileInfo.class);
                        ACLMessage req = new ACLMessage(ACLMessage.REQUEST);
                        req.addReceiver(getAID("rlStorage"));
                        req.setOntology("STORAGE_REQUEST");
                        req.setContent(JsonUtils.toJson(file));
                        send(req);
                    } 
                    else if ("STORAGE_DECISION".equals(msg.getOntology())) {
                        // Execute decision and notify Monitor
                        String decision = msg.getContent();
                        System.out.println("StorageAgent -> Moving file to " + decision);
                        
                        ACLMessage res = new ACLMessage(ACLMessage.INFORM);
                        res.addReceiver(getAID("monitor"));
                        res.setContent("RESULT_STORAGE|" + decision);
                        send(res);
                    }
                } else {
                    block();
                }
            }
        });
    }
}