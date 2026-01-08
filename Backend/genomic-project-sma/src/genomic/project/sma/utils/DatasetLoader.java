package genomic.project.sma.utils;

import genomic.project.sma.model.FileInfo;
import genomic.project.sma.model.JobInfo;
import java.io.*;
import java.util.*;

public class DatasetLoader {

    public static List<FileInfo> loadFiles(String path) throws Exception {
        List<FileInfo> files = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new FileReader(path))) {
            String line = br.readLine(); // header
            while ((line = br.readLine()) != null) {
                if (line.trim().isEmpty()) continue;
                String[] p = line.split(",");
                files.add(new FileInfo(
                        p[0].trim(),
                        Double.parseDouble(p[1].trim()),
                        Double.parseDouble(p[2].trim()),
                        p[3].trim(),
                        Integer.parseInt(p[4].trim())
                ));
            }
        }
        return files;
    }

    public static List<JobInfo> loadJobs(String path) throws Exception {
        List<JobInfo> jobs = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new FileReader(path))) {
            String line = br.readLine(); // header
            while ((line = br.readLine()) != null) {
                if (line.trim().isEmpty()) continue;
                String[] p = line.split(",");
                jobs.add(new JobInfo(
                        p[0].trim(),
                        Integer.parseInt(p[1].trim()),
                        Integer.parseInt(p[2].trim()),
                        p[3].trim(),
                        p[4].trim()
                ));
            }
        }
        return jobs;
    }
}
