
import pandas as pd
import numpy as np
from lifelines import CoxPHFitter
import pickle
import os

class SurvivalModel:
    def __init__(self):
        self.cph = CoxPHFitter()
        # Features to include in the model
        self.feature_columns = ['Stage_Numeric', 'EGFR', 'KRAS', 'TP53', 'STK11', 'KEAP1', 'cg001', 'cg002', 'cg003']

    def train(self, df):
        # Preprocessing
        stage_map = {'I': 1, 'II': 2, 'III': 3, 'IV': 4}
        df['Stage_Numeric'] = df['Stage'].map(stage_map)
        
        data = df[self.feature_columns + ['Time', 'Event']]
        
        self.cph.fit(data, duration_col='Time', event_col='Event')
        self.cph.print_summary()

    def predict_survival_function(self, patient_data):
        # Expecting a DataFrame
        stage_map = {'I': 1, 'II': 2, 'III': 3, 'IV': 4}
        if 'Stage' in patient_data:
            patient_data['Stage_Numeric'] = stage_map.get(patient_data['Stage'], 0)
        
        # Ensure input is DataFrame
        if isinstance(patient_data, dict):
            patient_data = pd.DataFrame([patient_data])
            
        surv_func = self.cph.predict_survival_function(patient_data)
        return surv_func

    def save(self, path="survival_model.pkl"):
        with open(path, "wb") as f:
            pickle.dump(self.cph, f)

    def load(self, path="survival_model.pkl"):
        if os.path.exists(path):
            with open(path, "rb") as f:
                self.cph = pickle.load(f)
        else:
            print("Model file not found.")

if __name__ == "__main__":
    df = pd.read_csv("../data/genomic_data.csv")
    model = SurvivalModel()
    model.train(df)
    model.save("../models/survival_model.pkl")
