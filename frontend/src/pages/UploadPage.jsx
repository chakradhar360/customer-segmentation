// src/pages/UploadPage.jsx
import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, Typography, Button, Paper, LinearProgress,
  Alert, Chip, Divider, List, ListItem, ListItemIcon, ListItemText,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import TableChartIcon from "@mui/icons-material/TableChart";
import { uploadFile } from "../utils/api";

const REQUIRED_COLUMNS = ["CustomerID", "Name", "Age", "AnnualIncome", "SpendingScore"];

export default function UploadPage() {
  const [dragging, setDragging]   = useState(false);
  const [file, setFile]           = useState(null);
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState(null);  // { success, message, count }
  const [error, setError]         = useState(null);
  const fileRef                   = useRef();
  const navigate                  = useNavigate();

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    setResult(null);
    setError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const res = await uploadFile(file);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleUseSample = () => {
    // Navigate to dashboard; Dashboard will call /cluster which uses sample data automatically
    navigate("/dashboard");
  };

  return (
    <Box sx={{ minHeight: "calc(100vh - 64px)", bgcolor: "#0f172a", p: { xs: 2, md: 4 } }}>
      <Box sx={{ maxWidth: 800, mx: "auto" }}>

        {/* Hero */}
        <Box sx={{ textAlign: "center", mb: 6, pt: 4 }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 900,
              background: "linear-gradient(135deg, #6366f1 0%, #a78bfa 50%, #38bdf8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 1.5,
              letterSpacing: "-1px",
            }}
          >
            Customer Segmentation
          </Typography>
          <Typography variant="h6" sx={{ color: "#64748b", fontWeight: 400 }}>
            Upload your customer dataset and discover hidden segments with K-Means clustering
          </Typography>
        </Box>

        {/* Drop Zone */}
        <Paper
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current.click()}
          sx={{
            border: `2px dashed ${dragging ? "#6366f1" : "#334155"}`,
            borderRadius: 4,
            p: 6,
            textAlign: "center",
            cursor: "pointer",
            bgcolor: dragging ? "rgba(99,102,241,0.08)" : "#1e293b",
            transition: "all 0.2s",
            mb: 3,
            "&:hover": { borderColor: "#6366f1", bgcolor: "rgba(99,102,241,0.05)" },
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json"
            style={{ display: "none" }}
            onChange={(e) => handleFile(e.target.files[0])}
          />
          <UploadFileIcon sx={{ fontSize: 56, color: dragging ? "#6366f1" : "#334155", mb: 2 }} />
          {file ? (
            <Box>
              <Chip
                icon={<CheckCircleIcon />}
                label={file.name}
                color="success"
                sx={{ fontSize: "1rem", height: 36, mb: 1 }}
              />
              <Typography variant="body2" sx={{ color: "#64748b" }}>
                {(file.size / 1024).toFixed(1)} KB · Click to change file
              </Typography>
            </Box>
          ) : (
            <Box>
              <Typography variant="h6" sx={{ color: "#94a3b8", mb: 0.5 }}>
                Drop your CSV or JSON file here
              </Typography>
              <Typography variant="body2" sx={{ color: "#475569" }}>
                or click to browse files
              </Typography>
            </Box>
          )}
        </Paper>

        {loading && <LinearProgress sx={{ borderRadius: 4, mb: 2, bgcolor: "#1e293b", "& .MuiLinearProgress-bar": { bgcolor: "#6366f1" } }} />}
        {error   && <Alert severity="error" sx={{ mb: 2, bgcolor: "#450a0a", color: "#fca5a5", border: "1px solid #7f1d1d" }}>{error}</Alert>}

        {result?.success && (
          <Alert
            severity="success"
            icon={<CheckCircleIcon />}
            sx={{ mb: 2, bgcolor: "#052e16", color: "#86efac", border: "1px solid #14532d" }}
          >
            {result.message} — Ready to cluster!
          </Alert>
        )}

        {/* Action Buttons */}
        <Box sx={{ display: "flex", gap: 2, mb: 5, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            size="large"
            disabled={!file || loading}
            onClick={handleUpload}
            startIcon={<UploadFileIcon />}
            sx={{
              bgcolor: "#6366f1", "&:hover": { bgcolor: "#4f46e5" },
              borderRadius: 2, px: 4, fontWeight: 700, flex: 1, minWidth: 160,
            }}
          >
            Upload Dataset
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={handleUseSample}
            endIcon={<ArrowForwardIcon />}
            sx={{
              borderColor: "#334155", color: "#94a3b8",
              "&:hover": { borderColor: "#6366f1", color: "#a78bfa" },
              borderRadius: 2, px: 4, fontWeight: 700, flex: 1, minWidth: 160,
            }}
          >
            Use Sample Data
          </Button>
          {result?.success && (
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate("/dashboard")}
              endIcon={<ArrowForwardIcon />}
              sx={{
                bgcolor: "#10b981", "&:hover": { bgcolor: "#059669" },
                borderRadius: 2, px: 4, fontWeight: 700, flex: 1, minWidth: 160,
              }}
            >
              Go to Dashboard
            </Button>
          )}
        </Box>

        <Divider sx={{ borderColor: "#1e293b", mb: 4 }} />

        {/* CSV format guide */}
        <Paper sx={{ bgcolor: "#1e293b", border: "1px solid #334155", borderRadius: 3, p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <TableChartIcon sx={{ color: "#6366f1" }} />
            <Typography variant="subtitle1" sx={{ color: "#f1f5f9", fontWeight: 700 }}>
              Expected CSV Format
            </Typography>
          </Box>
          <List dense>
            {REQUIRED_COLUMNS.map((col) => (
              <ListItem key={col} sx={{ py: 0.25 }}>
                <ListItemIcon sx={{ minWidth: 28 }}>
                  <CheckCircleIcon sx={{ fontSize: 16, color: "#10b981" }} />
                </ListItemIcon>
                <ListItemText
                  primary={col}
                  primaryTypographyProps={{ sx: { color: "#94a3b8", fontSize: "0.875rem", fontFamily: "monospace" } }}
                />
              </ListItem>
            ))}
          </List>
          <Box
            sx={{
              mt: 2, p: 2, bgcolor: "#0f172a", borderRadius: 2,
              fontFamily: "monospace", fontSize: "0.8rem", color: "#64748b",
              border: "1px solid #1e293b",
            }}
          >
            CustomerID,Name,Age,AnnualIncome,SpendingScore<br />
            1,Alice,25,45,82<br />
            2,Bob,34,72,14<br />
            ...
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
