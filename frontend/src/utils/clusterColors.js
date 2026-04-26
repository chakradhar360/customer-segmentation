// src/utils/clusterColors.js
// One vivid color per cluster (up to 8 clusters)
export const CLUSTER_COLORS = [
  "#6366f1", // indigo
  "#f59e0b", // amber
  "#10b981", // emerald
  "#ef4444", // red
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#f97316", // orange
  "#14b8a6", // teal
];

export const CLUSTER_NAMES = [
  "Careful Spenders",
  "High Earners",
  "Budget Champions",
  "Premium Loyalists",
  "Middle Ground",
  "Bargain Hunters",
  "Affluent Leisure",
  "Value Seekers",
];

export const getColor = (label) => CLUSTER_COLORS[label % CLUSTER_COLORS.length];
export const getName  = (label) => CLUSTER_NAMES[label % CLUSTER_NAMES.length];
