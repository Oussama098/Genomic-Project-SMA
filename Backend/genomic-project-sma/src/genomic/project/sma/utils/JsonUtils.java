package genomic.project.sma.utils;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;
import java.io.IOException;

public class JsonUtils {
    private static final ObjectMapper mapper = new ObjectMapper();

    // --- JSON Conversion ---
    public static String toJson(Object obj) {
        try {
            return mapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            e.printStackTrace();
            return "{}";
        }
    }

    public static <T> T fromJson(String json, Class<T> clazz) {
        try {
            return mapper.readValue(json, clazz);
        } catch (IOException e) {
            e.printStackTrace();
            return null;
        }
    }

    // --- Persistence (Load/Save to Disk) ---
    public static void saveToFile(String filename, Object data) {
        try {
            mapper.writerWithDefaultPrettyPrinter().writeValue(new File(filename), data);
        } catch (IOException e) {
            System.err.println("Error saving file: " + e.getMessage());
        }
    }

    public static <T> T loadFromFile(String filename, TypeReference<T> typeRef) {
        try {
            File f = new File(filename);
            if (!f.exists()) return null;
            return mapper.readValue(f, typeRef);
        } catch (IOException e) {
            System.err.println("Error loading file: " + e.getMessage());
            return null;
        }
    }
}