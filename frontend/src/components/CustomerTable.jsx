// src/components/CustomerTable.jsx
import React, { useState } from "react";
import {
  Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Chip, Box, TextField, InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { getColor, getName } from "../utils/clusterColors";

const headCellSx = {
  color: "#64748b", fontWeight: 700, fontSize: "0.75rem",
  textTransform: "uppercase", letterSpacing: "0.08em",
  borderBottom: "1px solid #334155", bgcolor: "#0f172a",
};

export default function CustomerTable({ customers }) {
  const [page, setPage]       = useState(0);
  const [rowsPerPage]         = useState(10);
  const [search, setSearch]   = useState("");

  const filtered = customers.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    String(c.customerId).includes(search)
  );

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Card sx={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 3 }}>
      <CardContent>
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ color: "#f1f5f9", fontWeight: 700 }}>
              Customer Records
            </Typography>
            <Typography variant="caption" sx={{ color: "#64748b" }}>
              {filtered.length} of {customers.length} customers
            </Typography>
          </Box>
          <TextField
            size="small"
            placeholder="Search by name or ID…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#64748b", fontSize: 18 }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                color: "#f1f5f9",
                "& fieldset": { borderColor: "#334155" },
                "&:hover fieldset": { borderColor: "#6366f1" },
              },
              width: 240,
            }}
          />
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {["ID", "Name", "Age", "Income (k$)", "Spending Score", "Cluster"].map((h) => (
                  <TableCell key={h} sx={headCellSx}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginated.map((c, idx) => (
                <TableRow
                  key={c.customerId ?? idx}
                  sx={{
                    "&:hover": { bgcolor: "rgba(99,102,241,0.06)" },
                    "& td": { borderBottom: "1px solid #1e293b" },
                  }}
                >
                  <TableCell sx={{ color: "#64748b", fontSize: "0.8rem" }}>{c.customerId}</TableCell>
                  <TableCell sx={{ color: "#f1f5f9", fontWeight: 600, fontSize: "0.85rem" }}>{c.name}</TableCell>
                  <TableCell sx={{ color: "#cbd5e1", fontSize: "0.85rem" }}>{c.age}</TableCell>
                  <TableCell sx={{ color: "#cbd5e1", fontSize: "0.85rem" }}>${c.annualIncome}k</TableCell>
                  <TableCell sx={{ color: "#cbd5e1", fontSize: "0.85rem" }}>{c.spendingScore}</TableCell>
                  <TableCell>
                    {c.clusterLabel != null ? (
                      <Chip
                        label={`Cluster ${c.clusterLabel} · ${getName(c.clusterLabel)}`}
                        size="small"
                        sx={{
                          bgcolor: `${getColor(c.clusterLabel)}22`,
                          color: getColor(c.clusterLabel),
                          border: `1px solid ${getColor(c.clusterLabel)}55`,
                          fontWeight: 600, fontSize: "0.72rem",
                        }}
                      />
                    ) : (
                      <Chip label="Unassigned" size="small" sx={{ color: "#64748b", bgcolor: "#1e293b", border: "1px solid #334155" }} />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filtered.length}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPageOptions={[10]}
          sx={{ color: "#64748b", "& .MuiSvgIcon-root": { color: "#64748b" } }}
        />
      </CardContent>
    </Card>
  );
}
