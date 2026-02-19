
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib

class CreditRiskModel:
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
        self.features = ["CreditScore", "AnnualIncome", "DebtToIncome", "CreditHistoryYears", "OpenAccounts", "DerogatoryMarks"]

    def train(self, df):
        X = df[self.features]
        y = df["Default"]
        self.model.fit(X, y)
        print("Credit Risk Model Trained.")

    def predict(self, data):
        # Data is a dict
        df = pd.DataFrame([data])
        # Ensure column order
        df = df[self.features]
        prob = self.model.predict_proba(df)[0][1] # Probability of Default
        return prob

    def get_importance(self):
        importances = self.model.feature_importances_
        return dict(zip(self.features, importances))

    def save(self, is_path):
        joblib.dump(self.model, is_path)

    def load(self, path):
        self.model = joblib.load(path)
