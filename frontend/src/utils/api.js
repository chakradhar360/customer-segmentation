// src/utils/api.js
import axios from "axios";

// When running with `npm start` the proxy in package.json forwards /api → Spring Boot :8080
const BASE = "/api";

export const uploadFile = (file) => {
  const form = new FormData();
  form.append("file", file);
  return axios.post(`${BASE}/upload`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const fetchCustomers = () => axios.get(`${BASE}/customers`);

export const runClustering = (nClusters = 5) =>
  axios.post(`${BASE}/cluster?nClusters=${nClusters}`);
