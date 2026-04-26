package com.segmentation.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Aggregate statistics for one cluster segment */
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class ClusterSummary {
    private Integer clusterLabel;
    private Integer count;
    private Double  avgAge;
    private Double  avgIncome;
    private Double  avgSpending;
}
