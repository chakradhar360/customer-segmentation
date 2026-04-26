"""
Customer Segmentation ML Service
Flask REST API using K-Means Clustering
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import io
import json

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from Spring Boot backend

# ─────────────────────────────────────────────
#  Sample dataset used when no data is provided
# ─────────────────────────────────────────────
SAMPLE_DATA = [
    {"customerId": 1,  "name": "Alice",   "age": 19, "annualIncome": 15,  "spendingScore": 39},
    {"customerId": 2,  "name": "Bob",     "age": 21, "annualIncome": 15,  "spendingScore": 81},
    {"customerId": 3,  "name": "Carol",   "age": 20, "annualIncome": 16,  "spendingScore": 6},
    {"customerId": 4,  "name": "David",   "age": 23, "annualIncome": 16,  "spendingScore": 77},
    {"customerId": 5,  "name": "Eva",     "age": 31, "annualIncome": 17,  "spendingScore": 40},
    {"customerId": 6,  "name": "Frank",   "age": 22, "annualIncome": 17,  "spendingScore": 76},
    {"customerId": 7,  "name": "Grace",   "age": 35, "annualIncome": 18,  "spendingScore": 6},
    {"customerId": 8,  "name": "Henry",   "age": 23, "annualIncome": 18,  "spendingScore": 94},
    {"customerId": 9,  "name": "Ivy",     "age": 64, "annualIncome": 19,  "spendingScore": 3},
    {"customerId": 10, "name": "Jack",    "age": 30, "annualIncome": 19,  "spendingScore": 72},
    {"customerId": 11, "name": "Kate",    "age": 67, "annualIncome": 20,  "spendingScore": 14},
    {"customerId": 12, "name": "Liam",    "age": 35, "annualIncome": 20,  "spendingScore": 99},
    {"customerId": 13, "name": "Mia",     "age": 58, "annualIncome": 21,  "spendingScore": 15},
    {"customerId": 14, "name": "Noah",    "age": 24, "annualIncome": 21,  "spendingScore": 77},
    {"customerId": 15, "name": "Olivia",  "age": 37, "annualIncome": 23,  "spendingScore": 35},
    {"customerId": 16, "name": "Paul",    "age": 22, "annualIncome": 24,  "spendingScore": 76},
    {"customerId": 17, "name": "Quinn",   "age": 35, "annualIncome": 25,  "spendingScore": 49},
    {"customerId": 18, "name": "Rachel",  "age": 20, "annualIncome": 25,  "spendingScore": 67},
    {"customerId": 19, "name": "Sam",     "age": 52, "annualIncome": 28,  "spendingScore": 54},
    {"customerId": 20, "name": "Tina",    "age": 35, "annualIncome": 28,  "spendingScore": 46},
    {"customerId": 21, "name": "Uma",     "age": 35, "annualIncome": 29,  "spendingScore": 38},
    {"customerId": 22, "name": "Victor",  "age": 25, "annualIncome": 30,  "spendingScore": 61},
    {"customerId": 23, "name": "Wendy",   "age": 46, "annualIncome": 33,  "spendingScore": 42},
    {"customerId": 24, "name": "Xander",  "age": 31, "annualIncome": 33,  "spendingScore": 61},
    {"customerId": 25, "name": "Yara",    "age": 54, "annualIncome": 38,  "spendingScore": 55},
    {"customerId": 26, "name": "Zoe",     "age": 29, "annualIncome": 39,  "spendingScore": 42},
    {"customerId": 27, "name": "Aaron",   "age": 45, "annualIncome": 39,  "spendingScore": 40},
    {"customerId": 28, "name": "Beth",    "age": 35, "annualIncome": 40,  "spendingScore": 55},
    {"customerId": 29, "name": "Carl",    "age": 32, "annualIncome": 40,  "spendingScore": 58},
    {"customerId": 30, "name": "Diana",   "age": 28, "annualIncome": 42,  "spendingScore": 45},
    {"customerId": 31, "name": "Ethan",   "age": 32, "annualIncome": 44,  "spendingScore": 39},
    {"customerId": 32, "name": "Fiona",   "age": 33, "annualIncome": 46,  "spendingScore": 55},
    {"customerId": 33, "name": "George",  "age": 38, "annualIncome": 47,  "spendingScore": 45},
    {"customerId": 34, "name": "Hannah",  "age": 47, "annualIncome": 48,  "spendingScore": 42},
    {"customerId": 35, "name": "Ivan",    "age": 35, "annualIncome": 48,  "spendingScore": 52},
    {"customerId": 36, "name": "Julia",   "age": 45, "annualIncome": 54,  "spendingScore": 45},
    {"customerId": 37, "name": "Kevin",   "age": 32, "annualIncome": 54,  "spendingScore": 41},
    {"customerId": 38, "name": "Laura",   "age": 32, "annualIncome": 54,  "spendingScore": 55},
    {"customerId": 39, "name": "Mike",    "age": 33, "annualIncome": 54,  "spendingScore": 47},
    {"customerId": 40, "name": "Nina",    "age": 38, "annualIncome": 54,  "spendingScore": 55},
    {"customerId": 41, "name": "Oscar",   "age": 47, "annualIncome": 54,  "spendingScore": 38},
    {"customerId": 42, "name": "Petra",   "age": 35, "annualIncome": 56,  "spendingScore": 55},
    {"customerId": 43, "name": "Quentin", "age": 38, "annualIncome": 58,  "spendingScore": 42},
    {"customerId": 44, "name": "Rosa",    "age": 40, "annualIncome": 60,  "spendingScore": 55},
    {"customerId": 45, "name": "Steve",   "age": 35, "annualIncome": 62,  "spendingScore": 42},
    {"customerId": 46, "name": "Tracy",   "age": 55, "annualIncome": 62,  "spendingScore": 55},
    {"customerId": 47, "name": "Ulrich",  "age": 46, "annualIncome": 62,  "spendingScore": 42},
    {"customerId": 48, "name": "Vera",    "age": 32, "annualIncome": 62,  "spendingScore": 55},
    {"customerId": 49, "name": "Will",    "age": 46, "annualIncome": 64,  "spendingScore": 42},
    {"customerId": 50, "name": "Xena",    "age": 32, "annualIncome": 65,  "spendingScore": 48},
    {"customerId": 51, "name": "Yvonne",  "age": 32, "annualIncome": 65,  "spendingScore": 55},
    {"customerId": 52, "name": "Zack",    "age": 38, "annualIncome": 65,  "spendingScore": 48},
    {"customerId": 53, "name": "Amy",     "age": 28, "annualIncome": 67,  "spendingScore": 55},
    {"customerId": 54, "name": "Brad",    "age": 29, "annualIncome": 67,  "spendingScore": 42},
    {"customerId": 55, "name": "Chloe",   "age": 32, "annualIncome": 67,  "spendingScore": 82},
    {"customerId": 56, "name": "Derek",   "age": 30, "annualIncome": 67,  "spendingScore": 18},
    {"customerId": 57, "name": "Emily",   "age": 35, "annualIncome": 69,  "spendingScore": 82},
    {"customerId": 58, "name": "Felix",   "age": 32, "annualIncome": 70,  "spendingScore": 18},
    {"customerId": 59, "name": "Gina",    "age": 31, "annualIncome": 71,  "spendingScore": 82},
    {"customerId": 60, "name": "Hank",    "age": 32, "annualIncome": 72,  "spendingScore": 18},
    {"customerId": 61, "name": "Iris",    "age": 29, "annualIncome": 73,  "spendingScore": 82},
    {"customerId": 62, "name": "James",   "age": 29, "annualIncome": 73,  "spendingScore": 18},
    {"customerId": 63, "name": "Kara",    "age": 31, "annualIncome": 74,  "spendingScore": 82},
    {"customerId": 64, "name": "Leon",    "age": 29, "annualIncome": 74,  "spendingScore": 18},
    {"customerId": 65, "name": "Maya",    "age": 30, "annualIncome": 75,  "spendingScore": 82},
    {"customerId": 66, "name": "Nate",    "age": 31, "annualIncome": 76,  "spendingScore": 18},
    {"customerId": 67, "name": "Opal",    "age": 31, "annualIncome": 77,  "spendingScore": 82},
    {"customerId": 68, "name": "Percy",   "age": 32, "annualIncome": 77,  "spendingScore": 18},
    {"customerId": 69, "name": "Quin",    "age": 32, "annualIncome": 78,  "spendingScore": 82},
    {"customerId": 70, "name": "Rita",    "age": 32, "annualIncome": 78,  "spendingScore": 18},
    {"customerId": 71, "name": "Sean",    "age": 30, "annualIncome": 78,  "spendingScore": 82},
    {"customerId": 72, "name": "Tara",    "age": 28, "annualIncome": 85,  "spendingScore": 5},
    {"customerId": 73, "name": "Umar",    "age": 27, "annualIncome": 86,  "spendingScore": 14},
    {"customerId": 74, "name": "Vicky",   "age": 28, "annualIncome": 87,  "spendingScore": 11},
    {"customerId": 75, "name": "Wade",    "age": 27, "annualIncome": 87,  "spendingScore": 14},
    {"customerId": 76, "name": "Xia",     "age": 25, "annualIncome": 87,  "spendingScore": 20},
    {"customerId": 77, "name": "Yuki",    "age": 27, "annualIncome": 87,  "spendingScore": 11},
    {"customerId": 78, "name": "Zara",    "age": 31, "annualIncome": 87,  "spendingScore": 14},
    {"customerId": 79, "name": "Alex",    "age": 25, "annualIncome": 88,  "spendingScore": 20},
    {"customerId": 80, "name": "Bella",   "age": 24, "annualIncome": 88,  "spendingScore": 11},
    {"customerId": 81, "name": "Chris",   "age": 26, "annualIncome": 93,  "spendingScore": 14},
    {"customerId": 82, "name": "Daisy",   "age": 26, "annualIncome": 93,  "spendingScore": 3},
    {"customerId": 83, "name": "Eli",     "age": 30, "annualIncome": 97,  "spendingScore": 74},
    {"customerId": 84, "name": "Faye",    "age": 28, "annualIncome": 98,  "spendingScore": 77},
    {"customerId": 85, "name": "Glen",    "age": 27, "annualIncome": 99,  "spendingScore": 79},
    {"customerId": 86, "name": "Hope",    "age": 30, "annualIncome": 99,  "spendingScore": 72},
    {"customerId": 87, "name": "Ian",     "age": 29, "annualIncome": 101, "spendingScore": 79},
    {"customerId": 88, "name": "Jade",    "age": 31, "annualIncome": 103, "spendingScore": 74},
    {"customerId": 89, "name": "Kyle",    "age": 29, "annualIncome": 103, "spendingScore": 79},
    {"customerId": 90, "name": "Lily",    "age": 32, "annualIncome": 103, "spendingScore": 74},
    {"customerId": 91, "name": "Mark",    "age": 29, "annualIncome": 113, "spendingScore": 8},
    {"customerId": 92, "name": "Nora",    "age": 30, "annualIncome": 120, "spendingScore": 3},
    {"customerId": 93, "name": "Owen",    "age": 32, "annualIncome": 120, "spendingScore": 79},
    {"customerId": 94, "name": "Pam",     "age": 33, "annualIncome": 120, "spendingScore": 16},
    {"customerId": 95, "name": "Rex",     "age": 29, "annualIncome": 126, "spendingScore": 79},
    {"customerId": 96, "name": "Sue",     "age": 31, "annualIncome": 126, "spendingScore": 10},
    {"customerId": 97, "name": "Tom",     "age": 29, "annualIncome": 137, "spendingScore": 79},
    {"customerId": 98, "name": "Una",     "age": 32, "annualIncome": 137, "spendingScore": 15},
    {"customerId": 99, "name": "Val",     "age": 28, "annualIncome": 137, "spendingScore": 78},
    {"customerId": 100,"name": "Walt",    "age": 30, "annualIncome": 137, "spendingScore": 18},
]


def perform_clustering(df, n_clusters=5):
    """
    Preprocess features and apply K-Means clustering.
    Returns the original df with a new 'clusterLabel' column.
    """
    features = df[["age", "annualIncome", "spendingScore"]].copy()

    # Scale features so all three dimensions contribute equally
    scaler = StandardScaler()
    scaled = scaler.fit_transform(features)

    # K-Means with a fixed random state for reproducibility
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    df = df.copy()
    df["clusterLabel"] = kmeans.fit_predict(scaled)

    return df


# ─────────────────────────────────────────────────────────────────
#  POST /cluster
#  Body: { "customers": [...], "nClusters": 5 }   (JSON)
#   OR   multipart/form-data with file= CSV
# ─────────────────────────────────────────────────────────────────
@app.route("/cluster", methods=["POST"])
def cluster():
    try:
        n_clusters = int(request.args.get("nClusters", 5))

        # ── Case 1: JSON body ──────────────────────────────────────
        if request.is_json:
            body = request.get_json()
            customers = body.get("customers", [])

            if not customers:
                # Fall back to sample data
                customers = SAMPLE_DATA

            df = pd.DataFrame(customers)

        # ── Case 2: CSV file upload ────────────────────────────────
        elif "file" in request.files:
            file = request.files["file"]
            content = file.read().decode("utf-8")
            df = pd.read_csv(io.StringIO(content))
            # Normalise column names to camelCase
            df.columns = [c.strip().replace(" ", "").replace("_", "") for c in df.columns]
            col_map = {
                "CustomerID": "customerId", "customerid": "customerId",
                "Name": "name",
                "Age": "age",
                "AnnualIncome(k$)": "annualIncome", "annualincome": "annualIncome",
                "SpendingScore(1-100)": "spendingScore", "spendingscore": "spendingScore",
            }
            df.rename(columns=col_map, inplace=True)

        # ── Case 3: No data – use sample ──────────────────────────
        else:
            df = pd.DataFrame(SAMPLE_DATA)

        # Validate required columns
        required = {"age", "annualIncome", "spendingScore"}
        missing = required - set(df.columns)
        if missing:
            return jsonify({"error": f"Missing columns: {missing}"}), 400

        # Convert numeric columns
        for col in ["age", "annualIncome", "spendingScore"]:
            df[col] = pd.to_numeric(df[col], errors="coerce")
        df.dropna(subset=["age", "annualIncome", "spendingScore"], inplace=True)

        # Add id / name columns if absent
        if "customerId" not in df.columns:
            df["customerId"] = range(1, len(df) + 1)
        if "name" not in df.columns:
            df["name"] = [f"Customer {i}" for i in df["customerId"]]

        result_df = perform_clustering(df, n_clusters=n_clusters)

        # Build cluster summary stats
        summary = []
        for label in sorted(result_df["clusterLabel"].unique()):
            group = result_df[result_df["clusterLabel"] == label]
            summary.append({
                "clusterLabel": int(label),
                "count": int(len(group)),
                "avgAge": round(float(group["age"].mean()), 1),
                "avgIncome": round(float(group["annualIncome"].mean()), 1),
                "avgSpending": round(float(group["spendingScore"].mean()), 1),
            })

        return jsonify({
            "success": True,
            "totalCustomers": len(result_df),
            "nClusters": n_clusters,
            "customers": result_df.to_dict(orient="records"),
            "clusterSummary": summary,
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ─────────────────────────────────────────────────────────────────
#  GET /sample  – returns the built-in sample dataset (no ML)
# ─────────────────────────────────────────────────────────────────
@app.route("/sample", methods=["GET"])
def sample():
    return jsonify({"customers": SAMPLE_DATA, "total": len(SAMPLE_DATA)})


# ─────────────────────────────────────────────────────────────────
#  GET /health
# ─────────────────────────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "ml-service"})


if __name__ == "__main__":
    print("🐍  ML Service starting on http://localhost:5001")
    app.run(host="0.0.0.0", port=5001, debug=True)
