package genomic.project.sma.utils;

import java.io.File;
import java.io.FileWriter;
import java.io.IOException;

public class ExperimentLogger {

    private static final String FILE = "results.csv";

    public static synchronized void log(int step,
                                        double storageReward,
                                        double resourceReward) {

        boolean writeHeader = !new File(FILE).exists();

        try (FileWriter fw = new FileWriter(FILE, true)) {

            if (writeHeader) {
                fw.write("step,storageReward,resourceReward,totalReward\n");
            }

            double total = storageReward + resourceReward;
            fw.write(step + "," + storageReward + "," +
                     resourceReward + "," + total + "\n");

        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
