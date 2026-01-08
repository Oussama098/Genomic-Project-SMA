package genomic.project.sma.boot;


import jade.core.Profile;
import jade.core.ProfileImpl;
import jade.core.Runtime;
import jade.wrapper.AgentContainer;
import genomic.project.sma.agents.*;

public class MainLauncher {
    public static void main(String[] args) throws Exception {
        Runtime rt = Runtime.instance();

        // 1. Main Container
        Profile mainProfile = new ProfileImpl();
        mainProfile.setParameter(Profile.MAIN, "true");
        mainProfile.setParameter(Profile.GUI, "true");
        rt.createMainContainer(mainProfile);

        // 2. Services Container (Management)
        Profile pA = new ProfileImpl();
        pA.setParameter(Profile.MAIN_HOST, "localhost");
        pA.setParameter(Profile.CONTAINER_NAME, "Management");
        AgentContainer containerA = rt.createAgentContainer(pA);

        // 3. Execution Container (Workers)
        Profile pB = new ProfileImpl();
        pB.setParameter(Profile.MAIN_HOST, "localhost");
        pB.setParameter(Profile.CONTAINER_NAME, "Execution");
        AgentContainer containerB = rt.createAgentContainer(pB);

        // 4. Deploy Agents
        // Brains in Management
        containerA.createNewAgent("monitor", MonitorAgent.class.getName(), null).start();
        containerA.createNewAgent("rlStorage", RLStorageAgent.class.getName(), null).start();
        containerA.createNewAgent("rlResource", RLResourceAgent.class.getName(), null).start();

        // Workers in Execution
        containerB.createNewAgent("storage", StorageAgent.class.getName(), null).start();
        containerB.createNewAgent("allocator", ResourceAllocatorAgent.class.getName(), null).start();
        
        System.out.println("✅ Distributed Genomic SMA System Launched.");
    }
}