// src/components/Navbar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AppBar, Toolbar, Typography, Button, Box,
} from "@mui/material";
import BubbleChartIcon from "@mui/icons-material/BubbleChart";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DashboardIcon from "@mui/icons-material/Dashboard";

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        borderBottom: "1px solid rgba(99,102,241,0.3)",
      }}
    >
      <Toolbar sx={{ gap: 1 }}>
        <BubbleChartIcon sx={{ color: "#6366f1", mr: 1, fontSize: 32 }} />
        <Typography
          variant="h6"
          sx={{
            flexGrow: 1,
            fontWeight: 800,
            letterSpacing: "-0.5px",
            background: "linear-gradient(90deg, #6366f1, #a78bfa)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          SegmentIQ
        </Typography>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            component={Link}
            to="/"
            startIcon={<UploadFileIcon />}
            variant={pathname === "/" ? "contained" : "text"}
            sx={{
              color: pathname === "/" ? "#fff" : "#94a3b8",
              bgcolor: pathname === "/" ? "#6366f1" : "transparent",
              "&:hover": { bgcolor: pathname === "/" ? "#4f46e5" : "rgba(99,102,241,0.1)" },
              borderRadius: 2,
            }}
          >
            Upload
          </Button>
          <Button
            component={Link}
            to="/dashboard"
            startIcon={<DashboardIcon />}
            variant={pathname === "/dashboard" ? "contained" : "text"}
            sx={{
              color: pathname === "/dashboard" ? "#fff" : "#94a3b8",
              bgcolor: pathname === "/dashboard" ? "#6366f1" : "transparent",
              "&:hover": { bgcolor: pathname === "/dashboard" ? "#4f46e5" : "rgba(99,102,241,0.1)" },
              borderRadius: 2,
            }}
          >
            Dashboard
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
