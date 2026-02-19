
from fastapi import APIRouter, HTTPException
import pandas as pd
import numpy as np
import os
import sys

# Add parent to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.finance_model import CreditRiskModel
# Import data generator for first run
from data.finance_data import generate_credit_data

router = APIRouter(
    prefix="/api/finance",
    tags=["finance"]
)

# Initialize Model
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")
MODEL_PATH = os.path.join(MODELS_DIR, "credit_model.pkl")
DATA_PATH = os.path.join(DATA_DIR, "credit_data.csv")

risk_model = CreditRiskModel()

try:
    if os.path.exists(MODEL_PATH):
        risk_model.load(MODEL_PATH)
    else:
        print("Training Finance Model...")
        if not os.path.exists(DATA_PATH):
            generate_credit_data(output_path=DATA_PATH)
        
        df = pd.read_csv(DATA_PATH)
        risk_model.train(df)
        risk_model.save(MODEL_PATH)
except Exception as e:
    print(f"Error initializing finance model: {e}")

@router.post("/score")
def get_credit_score(data: dict):
    # Expects: {"CreditScore": 700, "AnnualIncome": 50000, ...}
    try:
        prob_default = risk_model.predict(data)
        
        # Calculate a "MATRiX Score" (inverse of risk, scaled 0-1000)
        matrix_score = int((1 - prob_default) * 1000)
        
        importance = risk_model.get_importance()
        
        return {
            "matrix_score": matrix_score,
            "probability_of_default": float(prob_default),
            "rating": "A" if matrix_score > 800 else ("B" if matrix_score > 600 else "C"),
            "drivers": importance
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/simulate")
def simulate_portfolio(threshold: int = 600):
    # Simulate impact of changing approval threshold
    try:
        if not os.path.exists(DATA_PATH):
             return {"error": "No data"}
        
        df = pd.read_csv(DATA_PATH)
        
        # We need predictions for all
        # To save time, we'll implement a batch predict or just mock based on known logic
        # For simulation, let's just use the 'CreditScore' column as a proxy for the 'MATRiX Score' 
        # since our synthetic logic defined it heavily by credit score.
        # Or better, let's run a quick batch inference? No, too slow for interactive slider.
        # Let's assume MATRiX Score ~ scaled Credit Score for this high-level demo.
        
        # Filter Approved
        # Threshold is MATRiX Score (0-1000). 
        # Approx CreditScore * 1.17 ?? No, let's use the actual model logic if possible or pre-compute.
        
        # Let's just use CreditScore from data as proxy for simpler demo speed
        # Real score: 300-850. Matrix Score: 0-1000.
        # Mapping: (CS - 300) / 550 * 1000 approx.
        
        df['SimulatedScore'] = ((df['CreditScore'] - 300) / 550 * 1000).astype(int)
        
        approved = df[df['SimulatedScore'] >= threshold]
        rejected = df[df['SimulatedScore'] < threshold]
        
        # Default Rate among approved
        default_rate = approved['Default'].mean() if len(approved) > 0 else 0
        
        # Revenue Projected: (Approved Count * Avg Income * 0.05 margin) - (Defaults * Avg Loan 10k)
        avg_loan_size = 15000
        interest_margin = 0.08 # 8%
        
        revenue = len(approved) * avg_loan_size * interest_margin
        losses = approved['Default'].sum() * avg_loan_size
        net_profit = revenue - losses
        
        return {
            "threshold": threshold,
            "approved_count": int(len(approved)),
            "rejected_count": int(len(rejected)),
            "approval_rate": float(len(approved) / len(df)),
            "default_rate_projected": float(default_rate),
            "projected_revenue": float(revenue),
            "projected_loss": float(losses),
            "net_profit": float(net_profit)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

