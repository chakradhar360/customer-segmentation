// src/components/ClusterCards.jsx
import React from "react";
import { Grid, Card, CardContent, Typography, Box, Chip } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import { getColor, getName } from "../utils/clusterColors";

export default function ClusterCards({ summary }) {
  if (!summary || summary.length === 0) return null;

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {summary.map((s) => (
        <Grid item xs={12} sm={6} md={4} lg={2.4} key={s.clusterLabel}>
          <Card
            sx={{
              background: "#1e293b",
              border: `1px solid ${getColor(s.clusterLabel)}44`,
              borderRadius: 3,
              boxShadow: `0 0 24px ${getColor(s.clusterLabel)}22`,
              transition: "transform 0.2s",
              "&:hover": { transform: "translateY(-4px)" },
            }}
          >
            <CardContent>
              {/* Cluster header */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                <Box
                  sx={{
                    width: 12, height: 12, borderRadius: "50%",
                    bgcolor: getColor(s.clusterLabel),
                    boxShadow: `0 0 8px ${getColor(s.clusterLabel)}`,
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{ color: getColor(s.clusterLabel), fontWeight: 700, fontSize: "0.7rem" }}
                >
                  CLUSTER {s.clusterLabel}
                </Typography>
              </Box>

              <Typography variant="subtitle2" sx={{ color: "#f1f5f9", fontWeight: 700, mb: 1, fontSize: "0.8rem" }}>
                {getName(s.clusterLabel)}
              </Typography>

              {/* Count */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1.5 }}>
                <PeopleIcon sx={{ fontSize: 16, color: "#64748b" }} />
                <Typography variant="h5" sx={{ color: "#f8fafc", fontWeight: 800 }}>
                  {s.count}
                </Typography>
                <Typography variant="caption" sx={{ color: "#64748b" }}>customers</Typography>
              </Box>

              {/* Stats */}
              {[
                { label: "Avg Age",     value: `${s.avgAge} yrs` },
                { label: "Avg Income",  value: `$${s.avgIncome}k` },
                { label: "Avg Spend",   value: `${s.avgSpending}` },
              ].map(({ label, value }) => (
                <Box key={label} sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>{label}</Typography>
                  <Typography variant="caption" sx={{ color: "#cbd5e1", fontWeight: 600 }}>{value}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
