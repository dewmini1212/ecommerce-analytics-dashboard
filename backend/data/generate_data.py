import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random
import os

def generate_ecommerce_dataset(num_rows=5500, seed=42):
    np.random.seed(seed)
    random.seed(seed)

    # Categories & Products mapping with realistic prices
    catalog = {
        "Electronics": [
            ("Wireless Noise-Canceling Headphones", 149.99),
            ("Mechanical RGB Keyboard", 89.50),
            ("Ergonomic Wireless Mouse", 45.00),
            ("4K Ultra HD Monitor 27-inch", 299.99),
            ("Smart Fitness Watch Series X", 199.00),
            ("USB-C Multi-Port Hub", 34.99),
            ("Portable Bluetooth Speaker", 59.95),
        ],
        "Apparel": [
            ("Premium Cotton Hoodie", 49.99),
            ("Slim-Fit Denim Jeans", 59.50),
            ("Breathable Running Shoes", 85.00),
            ("Waterproof Winter Jacket", 129.99),
            ("Classic Crewneck T-Shirt", 22.00),
            ("Leather Formal Belt", 29.95),
        ],
        "Home & Kitchen": [
            ("Stainless Steel Chef Knife Set", 79.99),
            ("Air Fryer XL 5.8 Qt", 109.00),
            ("Automatic Espresso Coffee Maker", 249.50),
            ("Memory Foam Pillow 2-Pack", 39.99),
            ("Robotic Vacuum Cleaner", 219.99),
            ("Insulated Thermal Tumbler 32oz", 24.50),
        ],
        "Beauty & Personal Care": [
            ("Hydrating Face Serum Hyaluronic", 28.50),
            ("Sonic Electric Toothbrush", 64.99),
            ("Organic Argan Hair Oil", 19.95),
            ("Luxury Perfume Eau de Parfum", 95.00),
            ("UV LED Gel Nail Dryer", 32.00),
        ],
        "Sports & Outdoors": [
            ("Non-Slip Yoga Mat 6mm", 29.99),
            ("Adjustable Dumbbell Set 50lbs", 189.00),
            ("Camping Backpack 50L Waterproof", 74.50),
            ("High-Pressure Bicycle Pump", 22.95),
            ("Resistance Bands Exercise Kit", 18.00),
        ],
        "Books & Stationery": [
            ("Hardcover Journal Leatherbound", 16.99),
            ("Fountain Pen Fine Nib Set", 24.50),
            ("Data Science & AI Handbook", 44.99),
            ("Ergonomic Laptop Stand Aluminum", 35.00),
        ]
    }

    # Countries with realistic distributions
    countries = ["United States", "United Kingdom", "Germany", "France", "Canada", "Australia", "Japan", "Netherlands", "Spain"]
    country_weights = [0.40, 0.15, 0.12, 0.08, 0.08, 0.06, 0.04, 0.04, 0.03]

    # Customer IDs - 550 active customers with power law distribution
    customer_ids = [f"CUST-{1000 + i}" for i in range(550)]
    # Pareto probabilities for realistic RFM (some high-frequency heavy spenders, many occasional)
    cust_probs = np.random.pareto(a=1.8, size=len(customer_ids))
    cust_probs /= cust_probs.sum()

    # Time frame: 2025-01-01 to 2025-12-31
    start_date = datetime(2025, 1, 1)
    end_date = datetime(2025, 12, 31)
    total_days = (end_date - start_date).days

    rows = []
    order_id_counter = 10000

    # We will generate batches of orders
    while len(rows) < num_rows:
        # Pick date with seasonal weight (higher in Nov-Dec)
        day_offset = random.randint(0, total_days)
        current_date = start_date + timedelta(days=day_offset, hours=random.randint(8, 21), minutes=random.randint(0, 59))
        
        # Holiday season boost (Nov-Dec)
        if current_date.month in [11, 12] and random.random() < 0.35:
            # Add extra orders for holiday peak
            pass

        # Customer selection
        cust_id = np.random.choice(customer_ids, p=cust_probs)
        # 3% chance of null CustomerID (simulating guest checkouts or incomplete records)
        if random.random() < 0.03:
            cust_id = np.nan

        country = np.random.choice(countries, p=country_weights)

        # Decide if this order is cancelled/returned (~5% chance)
        is_cancelled = random.random() < 0.05
        order_prefix = "C" if is_cancelled else "ORD-"
        order_id = f"{order_prefix}{order_id_counter}"
        order_id_counter += 1

        # Order item count (1 to 4 distinct items per order)
        num_items = random.choices([1, 2, 3, 4], weights=[0.6, 0.25, 0.1, 0.05])[0]
        categories = list(catalog.keys())

        for _ in range(num_items):
            cat = random.choice(categories)
            product_name, base_price = random.choice(catalog[cat])
            
            # Unit price variation (+/- 5%)
            unit_price = round(base_price * random.uniform(0.95, 1.05), 2)

            if is_cancelled:
                quantity = -random.randint(1, 3)
            else:
                quantity = random.choices([1, 2, 3, 4, 5], weights=[0.65, 0.20, 0.10, 0.03, 0.02])[0]

            rows.append({
                "OrderID": order_id,
                "CustomerID": cust_id,
                "ProductName": product_name,
                "Category": cat,
                "Quantity": quantity,
                "UnitPrice": unit_price,
                "OrderDate": current_date.strftime("%Y-%m-%d %H:%M:%S"),
                "Country": country
            })

    df = pd.DataFrame(rows[:num_rows])

    # Inject ~1.5% exact duplicates to test data cleaning
    duplicate_rows = df.sample(frac=0.015, random_state=seed)
    df = pd.concat([df, duplicate_rows], ignore_index=True)

    # Sort chronologically
    df["OrderDate"] = pd.to_datetime(df["OrderDate"])
    df = df.sort_values("OrderDate").reset_index(drop=True)
    df["OrderDate"] = df["OrderDate"].dt.strftime("%Y-%m-%d %H:%M:%S")

    return df

if __name__ == "__main__":
    output_dir = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(output_dir, "raw_retail_data.csv")
    print(f"Generating realistic dataset...")
    df = generate_ecommerce_dataset(num_rows=5500)
    df.to_csv(file_path, index=False)
    print(f"Successfully generated {len(df)} rows and saved to {file_path}")
