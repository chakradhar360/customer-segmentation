package com.segmentation.controller;

import com.segmentation.model.ClusterResponse;
import com.segmentation.model.Customer;
import com.segmentation.service.CustomerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * REST Controller – exposes all endpoints consumed by the React frontend.
 *
 *  POST /api/upload    – upload a CSV / JSON dataset
 *  GET  /api/customers – fetch the currently stored customer list
 *  POST /api/cluster   – trigger K-Means via the Python ML service
 *  GET  /api/health    – simple health-check
 */
@RestController
@RequestMapping("/api")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // ── Health check ─────────────────────────────────────────────────
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "ok", "service", "backend"));
    }

    // ── Upload dataset ───────────────────────────────────────────────
    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> upload(
            @RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "File is empty"));
            }
            int count = customerService.storeUploadedFile(file);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Uploaded " + count + " customers successfully",
                    "count", count
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // ── Fetch customer list ──────────────────────────────────────────
    @GetMapping("/customers")
    public ResponseEntity<Map<String, Object>> getCustomers() {
        List<Customer> customers = customerService.getAllCustomers();
        return ResponseEntity.ok(Map.of(
                "success", true,
                "customers", customers,
                "total", customers.size()
        ));
    }

    // ── Trigger clustering ───────────────────────────────────────────
    @PostMapping("/cluster")
    public ResponseEntity<ClusterResponse> cluster(
            @RequestParam(defaultValue = "5") int nClusters) {
        try {
            ClusterResponse result = customerService.cluster(nClusters);
            if (result == null) {
                return ResponseEntity.internalServerError().build();
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            // Surface a readable error body
            return ResponseEntity.internalServerError().build();
        }
    }
}
