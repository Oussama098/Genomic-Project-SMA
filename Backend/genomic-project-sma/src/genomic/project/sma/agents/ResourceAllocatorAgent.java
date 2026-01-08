package genomic.project.sma.agents;


import jade.core.Agent;
import jade.core.behaviours.CyclicBehaviour;
import jade.lang.acl.ACLMessage;
import genomic.project.sma.model.JobInfo;
import genomic.project.sma.utils.JsonUtils;

public class ResourceAllocatorAgent extends Agent {
    @Override
    protected void setup() {
        System.out.println("ResourceAllocator ready.");
        addBehaviour(new CyclicBehaviour() {
            @Override
            public void action() {
                ACLMessage msg = receive();
                if (msg != null) {
                    if ("JOB_INFO".equals(msg.getOntology())) {
                        JobInfo job = JsonUtils.fromJson(msg.getContent(), JobInfo.class);
                        ACLMessage req = new ACLMessage(ACLMessage.REQUEST);
                        req.addReceiver(getAID("rlResource"));
                        req.setOntology("RESOURCE_REQUEST");
                        req.setContent(JsonUtils.toJson(job));
                        send(req);
                    } 
                    else if ("RESOURCE_DECISION".equals(msg.getOntology())) {
                        String decision = msg.getContent();
                        System.out.println("Allocator -> Assigned " + decision);
                        
                        ACLMessage res = new ACLMessage(ACLMessage.INFORM);
                        res.addReceiver(getAID("monitor"));
                        res.setContent("RESULT_RESOURCE|" + decision);
                        send(res);
                    }
                } else {
                    block();
                }
            }
        });
    }
}