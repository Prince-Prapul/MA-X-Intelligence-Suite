
from fastapi import APIRouter, HTTPException
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

router = APIRouter(
    prefix="/api/retail",
    tags=["retail"]
)

@router.get("/forecast")
def get_sales_forecast():
    # Simulate 12 months of historical data + 3 months forecast
    # Base trend + Seasonality + Noise
    
    dates = pd.date_range(start=datetime.now() - timedelta(days=365), periods=15, freq='MS') # Monthly Start
    
    data = []
    base_sales = 50000
    growth = 500 # per month
    
    for i, date in enumerate(dates):
        month_idx = date.month
        # Seasonality: Peak in Nov/Dec
        seasonality = 1.2 if month_idx in [11, 12] else (0.9 if month_idx in [1, 2] else 1.0)
        
        trend = base_sales + (i * growth)
        sales = trend * seasonality + np.random.normal(0, 2000)
        
        is_forecast = i >= 12
        
        data.append({
            "date": date.strftime("%b %Y"),
            "sales": int(sales),
            "type": "Forecast" if is_forecast else "Historical"
        })
        
    return data

@router.get("/inventory")
def get_inventory_status():
    # Mock Inventory Database
    # SKU, Product, Stock, ReorderPoint, Velocity(Sales/Week)
    
    items = [
        {"sku": "SKU-001", "name": "Ceramic Tile - Carrara", "stock": 1200, "reorder": 500, "velocity": 200, "vendor": "StoneWorks"},
        {"sku": "SKU-002", "name": "Mosaic Sheet - Blue", "stock": 50, "reorder": 100, "velocity": 30, "vendor": "ArtTiles"},
        {"sku": "SKU-003", "name": "Grout - White 5lb", "stock": 45, "reorder": 50, "velocity": 40, "vendor": "FixItAll"},
        {"sku": "SKU-004", "name": "Marble Slab - Nero", "stock": 10, "reorder": 5, "velocity": 1, "vendor": "StoneWorks"},
        {"sku": "SKU-005", "name": "Adhesive - Pro", "stock": 300, "reorder": 150, "velocity": 80, "vendor": "FixItAll"},
    ]
    
    # Process Alerts
    results = []
    for item in items:
        status = "OK"
        if item["stock"] <= item["reorder"]:
            status = "Low Stock"
            # Calculate recommended order: Target 4 weeks coverage - current
            needed = (item["velocity"] * 4) - item["stock"]
            item["recommended_order"] = max(0, needed)
        else:
            item["recommended_order"] = 0
            
        item["status"] = status
        results.append(item)
        
    return results

@router.get("/vendors")
def get_vendor_matrix():
    # Mock Vendor Performance
    return [
        {"name": "StoneWorks", "fulfillment_speed": 9.2, "reliability": 98, "quality": 4.8},
        {"name": "ArtTiles", "fulfillment_speed": 7.5, "reliability": 90, "quality": 4.5},
        {"name": "FixItAll", "fulfillment_speed": 8.8, "reliability": 95, "quality": 4.2},
    ]

