from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from pipeline import EcommerceDataPipeline

app = FastAPI(
    title="E-Commerce Sales & Customer Analytics API",
    description="Analytics pipeline exposing revenue KPIs, product trends, and RFM customer segmentation.",
    version="1.0.0"
)

# Enable CORS for React frontend (Vite port 5173 / 3000 / localhost)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize data pipeline singleton
pipeline = EcommerceDataPipeline()

@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "E-Commerce Analytics Engine is running."}

@app.get("/api/categories")
def get_categories():
    categories = sorted(pipeline.df_clean['Category'].dropna().unique().tolist())
    return {"categories": ["All"] + categories}

@app.get("/api/kpis")
def get_kpis(
    start_date: Optional[str] = Query(None, description="YYYY-MM-DD"),
    end_date: Optional[str] = Query(None, description="YYYY-MM-DD"),
    category: Optional[str] = Query("All", description="Product Category Filter")
):
    return pipeline.get_kpi_summary(start_date=start_date, end_date=end_date, category=category)

@app.get("/api/revenue-trend")
def get_revenue_trend(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    category: Optional[str] = Query("All"),
    granularity: Optional[str] = Query("monthly", description="daily, weekly, monthly")
):
    return pipeline.get_revenue_trend(
        start_date=start_date,
        end_date=end_date,
        category=category,
        granularity=granularity
    )

@app.get("/api/top-products")
def get_top_products(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    category: Optional[str] = Query("All"),
    top_n: Optional[int] = Query(10, ge=1, le=50)
):
    products = pipeline.get_top_products(
        start_date=start_date,
        end_date=end_date,
        category=category,
        top_n=top_n
    )
    categories_breakdown = pipeline.get_category_metrics(start_date=start_date, end_date=end_date)
    return {
        "products": products,
        "categories": categories_breakdown
    }

@app.get("/api/rfm-segmentation")
def get_rfm_segmentation(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None)
):
    return pipeline.calculate_rfm_segmentation(start_date=start_date, end_date=end_date)

@app.get("/api/customers")
def get_customers(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    segment: Optional[str] = Query("All"),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(15, ge=1, le=100)
):
    rfm_data = pipeline.calculate_rfm_segmentation(start_date=start_date, end_date=end_date)
    customers = rfm_data.get("customers", [])

    # Filter by segment
    if segment and segment != "All":
        customers = [c for c in customers if c.get("Segment") == segment]

    # Search filter (CustomerID)
    if search:
        search_lower = search.lower()
        customers = [c for c in customers if search_lower in c.get("CustomerID", "").lower()]

    total_customers = len(customers)
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size

    paginated_customers = customers[start_idx:end_idx]

    return {
        "total": total_customers,
        "page": page,
        "page_size": page_size,
        "customers": paginated_customers
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
