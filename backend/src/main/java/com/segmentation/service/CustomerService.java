package com.segmentation.service;

import com.segmentation.model.ClusterResponse;
import com.segmentation.model.Customer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Service layer – holds uploaded customer data in memory and
 * delegates clustering work to the Python ML micro-service.
 */
@Service
public class CustomerService {

    private final RestTemplate restTemplate;

    /** In-memory store (no database needed for this demo) */
    private final List<Customer> customerStore = new CopyOnWriteArrayList<>();
    private ClusterResponse lastClusterResult = null;

    @Value("${ml.service.url:http://localhost:5001}")
    private String mlServiceUrl;

    public CustomerService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    // ────────────────────────────────────────────────────
    //  Upload helpers
    // ────────────────────────────────────────────────────

    /**
     * Parse a CSV/JSON MultipartFile and store rows in memory.
     * Returns the number of rows stored.
     */
    public int storeUploadedFile(MultipartFile file) throws Exception {
        String filename = Objects.requireNonNull(file.getOriginalFilename()).toLowerCase();
        List<Customer> parsed;

        if (filename.endsWith(".json")) {
            parsed = parseJson(file);
        } else {
            parsed = parseCsv(file);
        }

        customerStore.clear();
        customerStore.addAll(parsed);
        lastClusterResult = null; // invalidate previous clustering
        return parsed.size();
    }

    private List<Customer> parseCsv(MultipartFile file) throws Exception {
        String[] lines = new String(file.getBytes()).split("\\r?\\n");
        if (lines.length < 2) throw new IllegalArgumentException("CSV must have header + at least one row");

        String[] headers = lines[0].split(",");
        Map<String, Integer> idx = new HashMap<>();
        for (int i = 0; i < headers.length; i++) {
            idx.put(headers[i].trim().toLowerCase()
                    .replace(" ", "").replace("_", "").replace("(k$)", "").replace("(1-100)", ""),
                    i);
        }

        List<Customer> list = new ArrayList<>();
        for (int r = 1; r < lines.length; r++) {
            if (lines[r].isBlank()) continue;
            String[] cols = lines[r].split(",");
            Customer c = new Customer();
            c.setCustomerId(getInt(cols, idx, "customerid", r));
            c.setName(getString(cols, idx, "name", "Customer " + r));
            c.setAge(getInt(cols, idx, "age", null));
            c.setAnnualIncome(getDouble(cols, idx, "annualincome", null));
            c.setSpendingScore(getDouble(cols, idx, "spendingscore", null));
            list.add(c);
        }
        return list;
    }

    private List<Customer> parseJson(MultipartFile file) throws Exception {
        com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        Customer[] arr = mapper.readValue(file.getBytes(), Customer[].class);
        return Arrays.asList(arr);
    }

    private Integer getInt(String[] cols, Map<String, Integer> idx, String key, Integer fallback) {
        Integer i = idx.get(key);
        if (i == null || i >= cols.length) return fallback;
        try { return Integer.parseInt(cols[i].trim()); } catch (Exception e) { return fallback; }
    }

    private Double getDouble(String[] cols, Map<String, Integer> idx, String key, Double fallback) {
        Integer i = idx.get(key);
        if (i == null || i >= cols.length) return fallback;
        try { return Double.parseDouble(cols[i].trim()); } catch (Exception e) { return fallback; }
    }

    private String getString(String[] cols, Map<String, Integer> idx, String key, String fallback) {
        Integer i = idx.get(key);
        if (i == null || i >= cols.length) return fallback;
        return cols[i].trim().isEmpty() ? fallback : cols[i].trim();
    }

    // ────────────────────────────────────────────────────
    //  Data retrieval
    // ────────────────────────────────────────────────────

    public List<Customer> getAllCustomers() {
        return Collections.unmodifiableList(customerStore);
    }

    public boolean hasData() {
        return !customerStore.isEmpty();
    }

    // ────────────────────────────────────────────────────
    //  Clustering – delegates to Python ML service
    // ────────────────────────────────────────────────────

    /**
     * Call Python /cluster with the in-memory customer list (or sample data).
     */
    public ClusterResponse cluster(int nClusters) {
        String url = mlServiceUrl + "/cluster?nClusters=" + nClusters;

        Map<String, Object> body = new HashMap<>();
        // If we have uploaded data, send it; otherwise Python will use its sample set
        if (!customerStore.isEmpty()) {
            body.put("customers", customerStore);
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        ResponseEntity<ClusterResponse> response =
                restTemplate.postForEntity(url, request, ClusterResponse.class);

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            lastClusterResult = response.getBody();
            // Update in-memory store with cluster labels
            customerStore.clear();
            customerStore.addAll(lastClusterResult.getCustomers());
        }
        return lastClusterResult;
    }

    public ClusterResponse getLastClusterResult() {
        return lastClusterResult;
    }
}
