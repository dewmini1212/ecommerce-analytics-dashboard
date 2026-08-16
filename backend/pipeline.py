import pandas as pd
import numpy as np
import os
from datetime import datetime

class EcommerceDataPipeline:
    def __init__(self, data_path=None):
        if data_path is None:
            base_dir = os.path.dirname(os.path.abspath(__file__))
            data_path = os.path.join(base_dir, "data", "raw_retail_data.csv")
        
        self.data_path = data_path
        self.df_raw = None
        self.df_clean = None
        self.load_and_clean_data()

    def load_and_clean_data(self):
        """Loads CSV, drops duplicates, cleans nulls, and handles returns/cancellations."""
        if not os.path.exists(self.data_path):
            from data.generate_data import generate_ecommerce_dataset
            print("Data file not found. Generating new dataset...")
            os.makedirs(os.path.dirname(self.data_path), exist_ok=True)
            df = generate_ecommerce_dataset()
            df.to_csv(self.data_path, index=False)

        self.df_raw = pd.read_csv(self.data_path)
        df = self.df_raw.copy()

        # Data Cleaning Step 1: Remove exact duplicates
        df = df.drop_duplicates()

        # Data Cleaning Step 2: Parse Dates & Sort
        df['OrderDate'] = pd.to_datetime(df['OrderDate'])
        df = df.sort_values('OrderDate').reset_index(drop=True)

        # Data Cleaning Step 3: Extract Cancellation Flag & Valid Sales
        df['IsCancelled'] = df['Quantity'].le(0) | df['OrderID'].astype(str).str.startswith('C')
        df['TotalSpend'] = df['Quantity'] * df['UnitPrice']

        self.df_clean = df

    def filter_dataframe(self, start_date=None, end_date=None, category=None, include_cancelled=False):
        """Filters dataset based on date range, category, and cancellation status."""
        df = self.df_clean.copy()

        if not include_cancelled:
            df = df[~df['IsCancelled']]

        if start_date:
            df = df[df['OrderDate'] >= pd.to_datetime(start_date)]
        if end_date:
            # Include full end date till 23:59:59
            end_dt = pd.to_datetime(end_date)
            if end_dt.hour == 0 and end_dt.minute == 0:
                end_dt = end_dt.replace(hour=23, minute=59, second=59)
            df = df[df['OrderDate'] <= end_dt]

        if category and category.lower() != 'all':
            df = df[df['Category'] == category]

        return df

    def get_kpi_summary(self, start_date=None, end_date=None, category=None):
        """Computes core KPI summary metrics."""
        df_valid = self.filter_dataframe(start_date, end_date, category, include_cancelled=False)
        df_all = self.filter_dataframe(start_date, end_date, category, include_cancelled=True)

        total_revenue = float(df_valid['TotalSpend'].sum())
        total_orders = int(df_valid['OrderID'].nunique())
        
        # Customer counts (excluding null CustomerIDs)
        valid_custs = df_valid['CustomerID'].dropna()
        total_active_customers = int(valid_custs.nunique())

        avg_order_value = float(total_revenue / total_orders) if total_orders > 0 else 0.0
        total_items_sold = int(df_valid['Quantity'].sum())

        # Returning customer rate
        if total_active_customers > 0:
            cust_order_counts = valid_custs.value_counts()
            repeat_customers = (cust_order_counts > 1).sum()
            returning_customer_rate = float((repeat_customers / total_active_customers) * 100)
        else:
            returning_customer_rate = 0.0

        # Returned order count
        cancelled_orders = int(df_all[df_all['IsCancelled']]['OrderID'].nunique())

        return {
            "total_revenue": round(total_revenue, 2),
            "total_orders": total_orders,
            "active_customers": total_active_customers,
            "avg_order_value": round(avg_order_value, 2),
            "total_items_sold": total_items_sold,
            "returning_customer_rate": round(returning_customer_rate, 1),
            "cancelled_orders": cancelled_orders
        }

    def get_revenue_trend(self, start_date=None, end_date=None, category=None, granularity='monthly'):
        """Computes revenue & order trend over time (daily, weekly, monthly)."""
        df = self.filter_dataframe(start_date, end_date, category, include_cancelled=False)
        if df.empty:
            return []

        df_copy = df.copy()
        if granularity == 'daily':
            df_copy['period'] = df_copy['OrderDate'].dt.strftime('%Y-%m-%d')
        elif granularity == 'weekly':
            df_copy['period'] = df_copy['OrderDate'].dt.to_period('W').dt.start_time.dt.strftime('%Y-%m-%d')
        else: # monthly
            df_copy['period'] = df_copy['OrderDate'].dt.strftime('%Y-%m')

        grouped = df_copy.groupby('period').agg(
            revenue=('TotalSpend', 'sum'),
            orders=('OrderID', 'nunique'),
            active_customers=('CustomerID', 'nunique'),
            items_sold=('Quantity', 'sum')
        ).reset_index()

        grouped['revenue'] = grouped['revenue'].round(2)
        grouped['avg_order_value'] = (grouped['revenue'] / grouped['orders']).round(2)

        return grouped.to_dict(orient='records')

    def get_top_products(self, start_date=None, end_date=None, category=None, top_n=10):
        """Returns top products by revenue and quantity."""
        df = self.filter_dataframe(start_date, end_date, category, include_cancelled=False)
        if df.empty:
            return []

        grouped = df.groupby(['ProductName', 'Category']).agg(
            total_revenue=('TotalSpend', 'sum'),
            units_sold=('Quantity', 'sum'),
            total_orders=('OrderID', 'nunique')
        ).reset_index()

        grouped = grouped.sort_values(by='total_revenue', ascending=False).head(top_n)
        grouped['total_revenue'] = grouped['total_revenue'].round(2)

        return grouped.to_dict(orient='records')

    def get_category_metrics(self, start_date=None, end_date=None):
        """Returns revenue & order distribution across all categories."""
        df = self.filter_dataframe(start_date, end_date, None, include_cancelled=False)
        if df.empty:
            return []

        grouped = df.groupby('Category').agg(
            revenue=('TotalSpend', 'sum'),
            orders=('OrderID', 'nunique'),
            units_sold=('Quantity', 'sum')
        ).reset_index()

        total_rev = grouped['revenue'].sum()
        grouped['revenue'] = grouped['revenue'].round(2)
        grouped['share_percentage'] = ((grouped['revenue'] / total_rev) * 100).round(1) if total_rev > 0 else 0
        grouped = grouped.sort_values(by='revenue', ascending=False)

        return grouped.to_dict(orient='records')

    def calculate_rfm_segmentation(self, start_date=None, end_date=None):
        """
        Calculates RFM (Recency, Frequency, Monetary) metrics & segments for customers.
        - Recency: Days since last order (lower is better, R_Score 5 = most recent)
        - Frequency: Number of unique orders (higher is better, F_Score 5 = highest frequency)
        - Monetary: Total monetary spend (higher is better, M_Score 5 = highest spend)
        """
        df = self.filter_dataframe(start_date, end_date, category=None, include_cancelled=False)
        # Drop records without CustomerID for customer-level RFM
        df_cust = df.dropna(subset=['CustomerID']).copy()

        if df_cust.empty:
            return {"segments_summary": [], "customers": []}

        max_date = df_cust['OrderDate'].max() + pd.Timedelta(days=1)

        # Aggregate per customer
        rfm = df_cust.groupby('CustomerID').agg(
            Recency=('OrderDate', lambda x: (max_date - x.max()).days),
            Frequency=('OrderID', 'nunique'),
            Monetary=('TotalSpend', 'sum'),
            LastOrderDate=('OrderDate', 'max')
        ).reset_index()

        # Clean Monetary values
        rfm['Monetary'] = rfm['Monetary'].round(2)
        rfm['LastOrderDate'] = rfm['LastOrderDate'].dt.strftime('%Y-%m-%d')

        # Quantile scoring (1 to 5)
        # For Recency: lower days is better -> invert labels [5, 4, 3, 2, 1]
        try:
            rfm['R_Score'] = pd.qcut(rfm['Recency'], q=5, labels=[5, 4, 3, 2, 1], duplicates='drop').astype(int)
        except Exception:
            rfm['R_Score'] = pd.Series(pd.Series(rfm['Recency'].rank(ascending=False, method='first')).apply(lambda rank: min(5, max(1, int(rank / len(rfm) * 5) + 1))))

        try:
            rfm['F_Score'] = pd.qcut(rfm['Frequency'].rank(method='first'), q=5, labels=[1, 2, 3, 4, 5]).astype(int)
        except Exception:
            rfm['F_Score'] = pd.Series(pd.Series(rfm['Frequency'].rank(method='first')).apply(lambda rank: min(5, max(1, int(rank / len(rfm) * 5) + 1))))

        try:
            rfm['M_Score'] = pd.qcut(rfm['Monetary'].rank(method='first'), q=5, labels=[1, 2, 3, 4, 5]).astype(int)
        except Exception:
            rfm['M_Score'] = pd.Series(pd.Series(rfm['Monetary'].rank(method='first')).apply(lambda rank: min(5, max(1, int(rank / len(rfm) * 5) + 1))))

        # Customer Segment Labeling Rules
        def assign_segment(row):
            r, f, m = row['R_Score'], row['F_Score'], row['M_Score']
            
            if r >= 4 and f >= 4 and m >= 4:
                return 'Champions'
            elif r >= 3 and f >= 3 and m >= 3:
                return 'Loyal Customers'
            elif r >= 4 and f <= 2:
                return 'New Customers' if f == 1 else 'Potential Loyalists'
            elif r >= 3 and f <= 3:
                return 'Potential Loyalists'
            elif r <= 2 and f >= 3 and m >= 3:
                return 'At Risk'
            elif r <= 2 and f >= 4:
                return 'Cant Lose Them'
            elif r <= 2 and f <= 2:
                return 'Hibernating / Lost'
            else:
                return 'Needs Attention'

        rfm['Segment'] = rfm.apply(assign_segment, axis=1)

        # Segment Summary Statistics
        segment_summary = rfm.groupby('Segment').agg(
            customer_count=('CustomerID', 'count'),
            avg_recency=('Recency', 'mean'),
            avg_frequency=('Frequency', 'mean'),
            avg_monetary=('Monetary', 'mean'),
            total_revenue=('Monetary', 'sum')
        ).reset_index()

        total_customers = len(rfm)
        segment_summary['avg_recency'] = segment_summary['avg_recency'].round(1)
        segment_summary['avg_frequency'] = segment_summary['avg_frequency'].round(1)
        segment_summary['avg_monetary'] = segment_summary['avg_monetary'].round(2)
        segment_summary['total_revenue'] = segment_summary['total_revenue'].round(2)
        segment_summary['customer_share'] = ((segment_summary['customer_count'] / total_customers) * 100).round(1)
        
        # Color mapping for visual representation
        color_map = {
            'Champions': '#10B981',        # Emerald Green
            'Loyal Customers': '#3B82F6',   # Blue
            'Potential Loyalists': '#8B5CF6',# Purple
            'New Customers': '#06B6D4',     # Cyan
            'Needs Attention': '#F59E0B',   # Amber
            'At Risk': '#F97316',          # Orange
            'Cant Lose Them': '#EF4444',    # Bright Red
            'Hibernating / Lost': '#6B7280' # Slate Grey
        }
        segment_summary['color'] = segment_summary['Segment'].map(lambda x: color_map.get(x, '#64748B'))

        segment_summary = segment_summary.sort_values(by='total_revenue', ascending=False)

        return {
            "segments_summary": segment_summary.to_dict(orient='records'),
            "customers": rfm.to_dict(orient='records')
        }

if __name__ == '__main__':
    pipeline = EcommerceDataPipeline()
    kpis = pipeline.get_kpi_summary()
    print("KPI Summary:", kpis)
    rfm = pipeline.calculate_rfm_segmentation()
    print("RFM Summary:", len(rfm["customers"]), "customers segmented into", len(rfm["segments_summary"]), "groups.")
