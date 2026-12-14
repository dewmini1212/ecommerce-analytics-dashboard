# E-Commerce Sales & Customer Analytics Dashboard

## 🔗 Live Demo
https://ecommerce-analytics-dashboard-dewmini1.vercel.app

Note: the first load may take a few seconds while the backend wakes up.

A full-stack analytics platform and UI/UX portfolio piece built to analyze transaction data, track sales performance over time, evaluate top product categories, and execute RFM (Recency, Frequency, Monetary) customer segmentation.

![Dashboard Preview](https://img.shields.io/badge/Stack-FastAPI%20%7C%20Pandas%20%7C%20React%20%7C%20TailwindCSS%20%7C%20Recharts-6366F1)

---

## 🌟 Key Features

1. **Executive KPI Dashboard**: Live tracking of Gross Revenue, Net Order Count, Active Unique Customers, Average Order Value (AOV), and Repeat Buyer Rate.
2. **Time-Series Revenue Trends**: Interactive line/area charts featuring granular toggles (Monthly, Weekly, Daily) and instant date range filtering.
3. **Product & Category Leaderboards**: Dual visualization switching between Top 10 revenue-generating products and category revenue share percentages.
4. **RFM Customer Segmentation Matrix**: Quantitative customer behavioral grouping based on Recency, Frequency, and Monetary scores mapped to 8 distinct customer personas.
5. **Interactive RFM Scatter Plot**: 2D scatter matrix mapping customer Recency vs Monetary spend colored by assigned customer segment.
6. **Searchable Customer Directory**: Paginated datatable exposing customer-level RFM metrics, calculated quantiles (R-F-M), last purchase dates, and segment badges.

---

## 📐 Data Pipeline & Analytics Methodology

### 1. Data Cleaning Pipeline (`backend/pipeline.py`)
- **Deduplication**: Removes exact duplicate transaction rows (`df.drop_duplicates()`).
- **Null Handling**: Identifies missing `CustomerID` entries and cleanses them prior to customer-level RFM calculations.
- **Cancellation & Return Processing**: Identifies returned orders where `Quantity <= 0` or `OrderID` starts with `'C'`. Net Revenue calculations isolate valid positive sales (`Quantity > 0`) while reporting returned order totals separately.
- **Metric Formulation**:
  - `Total Spend` = `Quantity * UnitPrice`
  - `Average Order Value (AOV)` = `Total Revenue / Total Net Orders`
  - `Returning Customer Rate` = `(Customers with >1 Order / Total Active Customers) * 100`

---

## 🎯 RFM Customer Segmentation Model

RFM is a proven customer segmentation strategy based on three quantitative parameters:

1. **Recency (R)**: Days elapsed between the customer's last order date and the dataset reference max date. *(Lower days = Higher score 1-5)*
2. **Frequency (F)**: Count of unique valid orders placed by the customer. *(Higher orders = Higher score 1-5)*
3. **Monetary (M)**: Total gross spend aggregated across all non-cancelled orders. *(Higher spend = Higher score 1-5)*

### Quantile Scoring Matrix
Each metric is binned into 5 quintiles (scores 1 to 5) using `pd.qcut` with rank-quantile fallbacks to ensure equal customer distribution across score bands:

| Persona | R Score | F Score | M Score | Business Meaning & Strategy |
| :--- | :---: | :---: | :---: | :--- |
| **Champions** | 4 - 5 | 4 - 5 | 4 - 5 | Bought recently, buy often, spend the most. **Strategy:** Loyalty rewards, early access. |
| **Loyal Customers** | 3 - 5 | 3 - 5 | 3 - 5 | Buy regularly and respond well to promotions. **Strategy:** Upsell higher value products. |
| **Potential Loyalists** | 3 - 5 | 1 - 3 | 1 - 3 | Recent buyers with moderate spend. **Strategy:** Recommend related items & membership deals. |
| **New Customers** | 4 - 5 | 1 | 1 | High recency, first-time purchase. **Strategy:** Onboarding welcome campaigns. |
| **Needs Attention** | 3 | 2 - 3 | 2 - 3 | Average recency and spend. **Strategy:** Limited-time discount triggers. |
| **At Risk** | 1 - 2 | 3 - 5 | 3 - 5 | High spenders who haven't ordered recently. **Strategy:** Re-engagement win-back campaigns. |
| **Cant Lose Them** | 1 - 2 | 4 - 5 | 4 - 5 | Used to buy frequently, absent for long. **Strategy:** VIP personalized phone/email outreach. |
| **Hibernating / Lost** | 1 - 2 | 1 - 2 | 1 - 2 | Low spenders, inactive for a long time. **Strategy:** Automated low-cost retargeting. |

---

## 🔌 FastAPI REST API Reference

The backend exposes the following CORS-enabled REST endpoints:

- `GET /api/kpis`: Summary metrics (Total Revenue, Orders, Active Customers, AOV, Returning Rate).
  - *Query Params*: `start_date`, `end_date`, `category`
- `GET /api/revenue-trend`: Time-series trend data.
  - *Query Params*: `start_date`, `end_date`, `category`, `granularity` (`daily`, `weekly`, `monthly`)
- `GET /api/top-products`: Top N products & category revenue distribution.
  - *Query Params*: `start_date`, `end_date`, `category`, `top_n`
- `GET /api/categories`: List of unique product categories.
- `GET /api/rfm-segmentation`: Segment summary counts, revenue share, and scatter data points.
  - *Query Params*: `start_date`, `end_date`
- `GET /api/customers`: Paginated customer profiles with RFM metrics and segment labels.
  - *Query Params*: `segment`, `search`, `page`, `page_size`

---

## 🛠️ How to Run Locally

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Launch Backend (FastAPI)
```bash
# Navigate to backend directory
cd backend

# (Optional) Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Generate synthetic transaction dataset (~5,500 rows)
python data/generate_data.py

# Start FastAPI server on port 8000
python -m uvicorn main:app --reload --port 8000
```
*Backend swagger API docs will be available at `http://localhost:8000/docs`.*

### 2. Launch Frontend (React + Vite)
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install Node packages
npm install

# Start Vite dev server
npm run dev
```
*The dashboard UI will open at `http://localhost:5173`.*

---

## 📂 Project Architecture

```
e-commerce sales and customer analytics dashboard/
├── backend/
│   ├── data/
│   │   ├── generate_data.py        # Generates ~5,500 realistic transactions
│   │   └── raw_retail_data.csv    # Synthetic dataset output
│   ├── pipeline.py                # Data cleaning & RFM segmentation engine
│   ├── main.py                    # FastAPI server exposing analytical APIs
│   └── requirements.txt           # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx         # Navigation header & live status
│   │   │   ├── Sidebar.jsx        # Date range & category filter panel
│   │   │   ├── KPICards.jsx       # Executive summary cards
│   │   │   ├── RevenueTrendChart.jsx # Interactive Recharts area chart
│   │   │   ├── TopProductsChart.jsx  # Product leaderboard & category pie
│   │   │   ├── CustomerSegmentationChart.jsx # RFM scatter plot & segment cards
│   │   │   └── CustomerTable.jsx  # Paginated customer directory
│   │   ├── services/
│   │   │   └── api.js             # API client connecting frontend to FastAPI
│   │   ├── App.jsx                # Layout & dashboard state coordinator
│   │   └── index.css              # Glassmorphism dark mode styles & Tailwind
│   ├── package.json
│   └── vite.config.js
└── README.md                      # Methodology & documentation
```
