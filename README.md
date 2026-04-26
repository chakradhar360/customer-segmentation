# SegmentIQ — Customer Segmentation Dashboard

A full-stack application that clusters customers by Age, Annual Income, and Spending Score using K-Means, then visualises the segments in a React dashboard.

```
project-root/
├── frontend/          ← React 18 + MUI + Recharts
├── backend/           ← Spring Boot 3 REST API
└── ml-service/        ← Python Flask + scikit-learn
```

---

## Architecture

```
React (3000) ──POST /api/cluster──► Spring Boot (8080) ──POST /cluster──► Flask ML (5001)
                                        │ stores data in memory
                                        └──GET  /api/customers
```

---

## Prerequisites

| Tool        | Version  | Install                                  |
|-------------|----------|------------------------------------------|
| Node.js     | ≥ 18     | https://nodejs.org                       |
| npm         | ≥ 9      | comes with Node.js                       |
| Java        | ≥ 17     | https://adoptium.net                     |
| Maven       | ≥ 3.9    | https://maven.apache.org                 |
| Python      | ≥ 3.10   | https://python.org                       |
| pip         | ≥ 23     | comes with Python                        |

---

## Quick Start (3 terminals)

### Terminal 1 – ML Service (Python Flask)

```bash
cd ml-service
pip install -r requirements.txt
python app.py
# ✅  Running on http://localhost:5001
```

### Terminal 2 – Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
# ✅  Running on http://localhost:8080
```

### Terminal 3 – Frontend (React)

```bash
cd frontend
npm install
npm start
# ✅  Running on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## API Reference

### ML Service — `http://localhost:5001`

| Method | Path       | Description                                      |
|--------|------------|--------------------------------------------------|
| GET    | /health    | Health check                                     |
| GET    | /sample    | Return raw sample dataset (no clustering)        |
| POST   | /cluster   | Cluster customers; body `{customers:[...]}` JSON |

Query param: `?nClusters=5` (default 5)

**POST /cluster request body (optional):**
```json
{
  "customers": [
    { "customerId": 1, "name": "Alice", "age": 25, "annualIncome": 45, "spendingScore": 82 }
  ]
}
```
If the body is empty the service uses its built-in 100-row sample dataset.

**Response:**
```json
{
  "success": true,
  "totalCustomers": 100,
  "nClusters": 5,
  "customers": [
    { "customerId": 1, "name": "Alice", "age": 25, "annualIncome": 45.0,
      "spendingScore": 82.0, "clusterLabel": 2 }
  ],
  "clusterSummary": [
    { "clusterLabel": 0, "count": 22, "avgAge": 32.1, "avgIncome": 86.5, "avgSpending": 17.3 }
  ]
}
```

---

### Backend — `http://localhost:8080`

| Method | Path              | Description                              |
|--------|-------------------|------------------------------------------|
| GET    | /api/health       | Health check                             |
| POST   | /api/upload       | Upload CSV/JSON file (multipart/form-data) |
| GET    | /api/customers    | Fetch stored customer list               |
| POST   | /api/cluster      | Trigger clustering via ML service        |

Query param for cluster: `?nClusters=5`

---

## CSV Format

Your upload file must have these columns (column names are flexible — see mapping in `app.py`):

```
CustomerID,Name,Age,AnnualIncome,SpendingScore
1,Alice,25,45,82
2,Bob,34,72,14
```

- **AnnualIncome** — in thousands of dollars (k$)
- **SpendingScore** — integer 1–100

---

## How K-Means Works Here

1. **Features selected:** Age, Annual Income, Spending Score
2. **Standardisation:** `StandardScaler` normalises each feature to zero mean / unit variance
3. **K-Means** runs with `n_init=10` and `random_state=42` for reproducibility
4. **Cluster labels** (0 … K-1) are appended to every customer record
5. **Summary statistics** (mean age, income, spending per cluster) are computed and returned

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `npm install` fails | Check Node ≥ 18: `node -v` |
| Spring Boot won't start | Check Java 17+: `java -version`; run `mvn -v` |
| Flask errors on import | `pip install -r requirements.txt` again |
| Dashboard shows "Could not reach backend" | Make sure both backend (8080) and ML service (5001) are running |
| CORS errors in browser console | Verify `AppConfig.java` allows `http://localhost:3000` |

---

## Project Structure (detailed)

```
frontend/
├── public/index.html
├── package.json
└── src/
    ├── index.js
    ├── App.js
    ├── components/
    │   ├── Navbar.jsx         ← top navigation bar
    │   ├── ClusterCards.jsx   ← summary stat cards per cluster
    │   ├── ScatterPlot.jsx    ← Recharts scatter chart
    │   └── CustomerTable.jsx  ← paginated + searchable table
    ├── pages/
    │   ├── UploadPage.jsx     ← drag-and-drop CSV upload
    │   └── DashboardPage.jsx  ← main analytics view
    └── utils/
        ├── api.js             ← axios calls to backend
        └── clusterColors.js   ← colour + name palette

backend/
├── pom.xml
└── src/main/
    ├── resources/application.properties
    └── java/com/segmentation/
        ├── CustomerSegmentationApplication.java
        ├── config/AppConfig.java          ← CORS + RestTemplate
        ├── controller/CustomerController.java
        ├── service/CustomerService.java
        └── model/
            ├── Customer.java
            ├── ClusterSummary.java
            └── ClusterResponse.java

ml-service/
├── requirements.txt
└── app.py                    ← Flask API + K-Means logic
```
