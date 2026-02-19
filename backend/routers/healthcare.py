
from fastapi import APIRouter, HTTPException
import pandas as pd
import numpy as np
import os
import sys

# Add parent directory to path to import models if needed, 
# though relative imports should work if run from backend root.
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.severity_model import SeverityModel
from models.survival_model import SurvivalModel

router = APIRouter(
    prefix="/api", # Keeping existing prefix to minimize frontend breakage for now, or we can namespace /api/healthcare
    tags=["healthcare"]
)

# Load Models
# We'll load them here so they are specific to this module
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")

severity_model = SeverityModel()
survival_model = SurvivalModel()

# Initialize/Load models on import (or use a startup event)
try:
    if os.path.exists(os.path.join(MODELS_DIR, "severity_model.pkl")):
        severity_model.load(os.path.join(MODELS_DIR, "severity_model.pkl"))
    else:
        print("Training Severity Model...")
        if os.path.exists(os.path.join(DATA_DIR, "clinical_data.csv")):
            df = pd.read_csv(os.path.join(DATA_DIR, "clinical_data.csv"))
            severity_model.train(df)
            severity_model.save(os.path.join(MODELS_DIR, "severity_model.pkl"))
        else:
            print("Warning: clinical_data.csv not found for training.")

    if os.path.exists(os.path.join(MODELS_DIR, "survival_model.pkl")):
        survival_model.load(os.path.join(MODELS_DIR, "survival_model.pkl"))
    else:
        print("Training Survival Model...")
        if os.path.exists(os.path.join(DATA_DIR, "genomic_data.csv")):
            df = pd.read_csv(os.path.join(DATA_DIR, "genomic_data.csv"))
            survival_model.train(df)
            survival_model.save(os.path.join(MODELS_DIR, "survival_model.pkl"))
        else:
             print("Warning: genomic_data.csv not found for training.")
except Exception as e:
    print(f"Error loading/training models: {e}")


@router.get("/dashboard/summary")
def get_dashboard_summary():
    try:
        clinical_df = pd.read_csv(os.path.join(DATA_DIR, "clinical_data.csv"))
        genomic_df = pd.read_csv(os.path.join(DATA_DIR, "genomic_data.csv"))
        
        summary = {
            "total_patients": len(clinical_df),
            "high_risk_patients": int(clinical_df['Readmitted'].sum()),
            "avg_readmission_rate": float(clinical_df['Readmitted'].mean()),
            "luad_samples": len(genomic_df),
            "avg_survival_days": float(genomic_df[genomic_df['Event'] == 1]['Time'].mean())
        }
        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/patients")
def get_patients(limit: int = 50):
    try:
        clinical_df = pd.read_csv(os.path.join(DATA_DIR, "clinical_data.csv"))
        # Add predicted risk if not present (simulate real-time scoring)
        clinical_df = clinical_df.head(limit)
        
        predictions = []
        for _, row in clinical_df.iterrows():
            # Prepare data for prediction
            input_data = row.to_dict()
            risk = severity_model.predict(input_data)
            predictions.append(risk)
        
        clinical_df['RiskScore'] = predictions
        return clinical_df.to_dict(orient="records")
    except Exception as e:
         raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict/severity")
def predict_severity(patient_data: dict):
    try:
        risk = severity_model.predict(patient_data)
        explanation = severity_model.get_importance()
        # Sort explanation
        sorted_exp = dict(sorted(explanation.items(), key=lambda item: item[1], reverse=True))
        return {
            "risk_score": float(risk),
            "risk_level": "High" if risk > 0.7 else ("Medium" if risk > 0.3 else "Low"),
            "key_drivers": sorted_exp
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/analysis/survival")
def get_survival_analysis():
    try:
        # Return data for plotting survival curves (e.g. by Stage)
        genomic_df = pd.read_csv(os.path.join(DATA_DIR, "genomic_data.csv"))
        
        # Simple KM-like data for frontend visualization
        data_by_stage = {}
        for stage in genomic_df['Stage'].unique():
            subset = genomic_df[genomic_df['Stage'] == stage]
            # Sort by time
            subset = subset.sort_values(by='Time')
            # Calculate survival probability (simple stepwise)
            times = subset['Time'].tolist()
            probs = np.linspace(1, 0, len(times)).tolist() # Mocking KM for visualization speed
            data_by_stage[stage] = [{"time": t, "prob": p} for t, p in zip(times, probs) if t < 2000] # Cap for viz
            
        return data_by_stage
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/analysis/clustering")
def get_clustering_data():
    try:
        # Simulate high dimensional clustering (e.g., t-SNE on gene expression)
        genomic_df = pd.read_csv(os.path.join(DATA_DIR, "genomic_data.csv"))
        genes = ['EGFR', 'KRAS', 'TP53', 'STK11', 'KEAP1']
        
        # Project to 2D using PCA (mock or real)
        from sklearn.decomposition import PCA
        pca = PCA(n_components=2)
        components = pca.fit_transform(genomic_df[genes])
        
        result = []
        for i, (xy, stage) in enumerate(zip(components, genomic_df['Stage'])):
            result.append({
                "id": genomic_df.iloc[i]['SampleID'],
                "x": float(xy[0]),
                "y": float(xy[1]),
                "group": stage # coloring by stage
            })
        return result
    except Exception as e:
         raise HTTPException(status_code=500, detail=str(e))

@router.get("/analysis/signal")
def get_signal_detection_data():
    # Simulate time-series data for signal detection (e.g., readmission rate over time)
    dates = pd.date_range(start='2023-01-01', periods=30, freq='D')
    
    data = []
    base_rate = 0.15
    for date in dates:
        # Inject an anomaly/signal
        if date.day > 20 and date.day < 25:
            rate = base_rate + np.random.normal(0.1, 0.02) # Spike
        else:
            rate = base_rate + np.random.normal(0, 0.02)
        
        data.append({
            "date": date.strftime("%Y-%m-%d"),
            "value": max(0, rate),
            "threshold": 0.2
        })
    return data
