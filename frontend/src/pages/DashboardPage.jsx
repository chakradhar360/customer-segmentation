// src/pages/DashboardPage.jsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, Button, CircularProgress,
  Alert, Slider, Paper, Grid, Chip,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import BubbleChartIcon from "@mui/icons-material/BubbleChart";
import PeopleIcon from "@mui/icons-material/People";
import TuneIcon from "@mui/icons-material/Tune";
import { runClustering } from "../utils/api";
import ClusterCards from "../components/ClusterCards";
import ScatterPlot from "../components/ScatterPlot";
import CustomerTable from "../components/CustomerTable";

export default function DashboardPage() {
  const [customers,  setCustomers]  = useState([]);
  const [summary,    setSummary]    = useState([]);
  const [nClusters,  setNClusters]  = useState(5);
  const [pendingK,   setPendingK]   = useState(5);   // slider value before Apply
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [clustered,  setClustered]  = useState(false);

  const cluster = useCallback(async (k) => {
    setLoading(true);
    setError(null);
    try {
      const res = await runClustering(k);
      const data = res.data;
      setCustomers(data.customers || []);
      setSummary(data.clusterSummary || []);
      setNClusters(k);
      setClustered(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not reach the backend. Make sure Spring Boot (port 8080) and the ML service (port 5001) are running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-cluster on first load
  useEffect(() => { cluster(5); }, [cluster]);

  return (
    <Box sx={{ minHeight: "calc(100vh - 64px)", bgcolor: "#0f172a", p: { xs: 2, md: 4 } }}>

      {/* ── Page Header ─────────────────────────────────────────── */}
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 4, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 900, letterSpacing: "-0.5px",
              background: "linear-gradient(90deg, #f1f5f9, #94a3b8)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}
          >
            Segmentation Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: "#475569", mt: 0.5 }}>
            K-Means clustering on Age · Annual Income · Spending Score
          </Typography>
        </Box>

        {clustered && (
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
            <Chip
              icon={<PeopleIcon sx={{ fontSize: "14px !important" }} />}
              label={`${customers.length} customers`}
              sx={{ bgcolor: "#1e293b", color: "#94a3b8", border: "1px solid #334155" }}
            />
            <Chip
              icon={<BubbleChartIcon sx={{ fontSize: "14px !important" }} />}
              label={`${nClusters} clusters`}
              sx={{ bgcolor: "rgba(99,102,241,0.15)", color: "#a78bfa", border: "1px solid rgba(99,102,241,0.3)" }}
            />
          </Box>
        )}
      </Box>

      {/* ── Error Banner ────────────────────────────────────────── */}
      {error && (
        <Alert severity="error" sx={{ mb: 3, bgcolor: "#450a0a", color: "#fca5a5", border: "1px solid #7f1d1d" }}>
          {error}
        </Alert>
      )}

      {/* ── K Control Panel ─────────────────────────────────────── */}
      <Paper
        sx={{
          bgcolor: "#1e293b", border: "1px solid #334155",
          borderRadius: 3, p: 3, mb: 4,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <TuneIcon sx={{ color: "#6366f1" }} />
          <Typography variant="subtitle1" sx={{ color: "#f1f5f9", fontWeight: 700 }}>
            Cluster Configuration
          </Typography>
        </Box>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={7} md={8}>
            <Typography variant="caption" sx={{ color: "#64748b", mb: 1, display: "block" }}>
              Number of clusters (K): <b style={{ color: "#a78bfa" }}>{pendingK}</b>
            </Typography>
            <Slider
              value={pendingK}
              min={2} max={8} step={1}
              marks={[2,3,4,5,6,7,8].map((v) => ({ value: v, label: String(v) }))}
              onChange={(_, v) => setPendingK(v)}
              sx={{
                color: "#6366f1",
                "& .MuiSlider-markLabel": { color: "#475569", fontSize: "0.75rem" },
                "& .MuiSlider-mark": { bgcolor: "#334155" },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={5} md={4}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={() => cluster(pendingK)}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <RefreshIcon />}
              sx={{
                bgcolor: "#6366f1", "&:hover": { bgcolor: "#4f46e5" },
                borderRadius: 2, fontWeight: 700, py: 1.5,
              }}
            >
              {loading ? "Clustering…" : "Apply & Re-cluster"}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* ── Loading Spinner ──────────────────────────────────────── */}
      {loading && !clustered && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <Box sx={{ textAlign: "center" }}>
            <CircularProgress sx={{ color: "#6366f1", mb: 2 }} size={52} />
            <Typography sx={{ color: "#64748b" }}>Running K-Means clustering…</Typography>
          </Box>
        </Box>
      )}

      {/* ── Results ─────────────────────────────────────────────── */}
      {clustered && !loading && customers.length > 0 && (
        <>
          {/* Cluster summary cards */}
          <ClusterCards summary={summary} />

          {/* Scatter plot */}
          <Box sx={{ mb: 3 }}>
            <ScatterPlot customers={customers} />
          </Box>

          {/* Data table */}
          <CustomerTable customers={customers} />
        </>
      )}
    </Box>
  );
}
