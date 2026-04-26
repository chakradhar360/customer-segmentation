package com.segmentation.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a single customer record.
 * Mirrors the JSON fields produced by the Python ML service.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class Customer {
    private Integer customerId;
    private String  name;
    private Integer age;
    private Double  annualIncome;    // in k$
    private Double  spendingScore;   // 1-100
    private Integer clusterLabel;   // assigned by K-Means (-1 = not yet clustered)
}
