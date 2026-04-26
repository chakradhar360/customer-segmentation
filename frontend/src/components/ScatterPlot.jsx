// src/components/ScatterPlot.jsx
import React from "react";
import { Card, CardContent, Typography, Box } from "@mui/material";
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Label,
} from "recharts";
import { getColor, getName } from "../utils/clusterColors";

// Group customers by cluster label
function groupByCluster(customers) {
  const groups = {};
  customers.forEach((c) => {
    const label = c.clusterLabel ?? -1;
    if (!groups[label]) groups[label] = [];
    groups[label].push({ x: c.annualIncome, y: c.spendingScore, name: c.name, age: c.age });
  });
  return groups;
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <Box sx={{
        bgcolor: "#0f172a", border: "1px solid #334155",
        borderRadius: 2, p: 1.5, fontSize: "0.8rem", color: "#f1f5f9",
      }}>
        <Typography variant="subtitle2" sx={{ color: "#a78bfa", mb: 0.5 }}>{d.name}</Typography>
        <div>Income: <b>${d.x}k</b></div>
        <div>Spending: <b>{d.y}</b></div>
        <div>Age: <b>{d.age}</b></div>
      </Box>
    );
  }
  return null;
};

export default function ScatterPlot({ customers }) {
  const groups = groupByCluster(customers);
  const clusterLabels = Object.keys(groups).map(Number).sort((a, b) => a - b);

  return (
    <Card sx={{
      background: "#1e293b",
      border: "1px solid #334155",
      borderRadius: 3,
    }}>
      <CardContent>
        <Typography variant="h6" sx={{ color: "#f1f5f9", fontWeight: 700, mb: 0.5 }}>
          Income vs Spending Score
        </Typography>
        <Typography variant="caption" sx={{ color: "#64748b" }}>
          Each dot is a customer — color indicates cluster membership
        </Typography>

        <Box sx={{ mt: 3, height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 30, bottom: 30, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="x"
                type="number"
                domain={["auto", "auto"]}
                tick={{ fill: "#64748b", fontSize: 12 }}
                stroke="#334155"
              >
                <Label value="Annual Income (k$)" position="bottom" offset={10} fill="#64748b" fontSize={13} />
              </XAxis>
              <YAxis
                dataKey="y"
                type="number"
                domain={[0, 100]}
                tick={{ fill: "#64748b", fontSize: 12 }}
                stroke="#334155"
              >
                <Label value="Spending Score" angle={-90} position="insideLeft" offset={10} fill="#64748b" fontSize={13} />
              </YAxis>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => (
                  <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{value}</span>
                )}
              />
              {clusterLabels.map((label) => (
                <Scatter
                  key={label}
                  name={getName(label)}
                  data={groups[label]}
                  fill={getColor(label)}
                  opacity={0.85}
                  r={6}
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}
