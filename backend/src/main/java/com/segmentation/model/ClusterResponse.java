package com.segmentation.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/** Full response returned by the Python /cluster endpoint */
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class ClusterResponse {
    private Boolean           success;
    private Integer           totalCustomers;
    private Integer           nClusters;
    private List<Customer>    customers;
    private List<ClusterSummary> clusterSummary;
}
