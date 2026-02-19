
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import pickle
import os

class SeverityModel:
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.feature_columns = ['Age', 'Gender_Male', 'Diabetes', 'Hypertension', 'HeartFailure', 'PrevAdmissions', 'LOS']

    def train(self, df):
        # Preprocessing
        df['Gender_Male'] = (df['Gender'] == 'Male').astype(int)
        
        X = df[self.feature_columns]
        y = df['Readmitted']
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        self.model.fit(X_train, y_train)
        
        y_pred = self.model.predict(X_test)
        print("Severity Model Accuracy:", accuracy_score(y_test, y_pred))
        print(classification_report(y_test, y_pred))

    def predict(self, patient_data):
        # Expecting a dict or DataFrame row with keys matching preprocessed features
        # If 'Gender' is passed as 'Male'/'Female', it needs conversion
        if 'Gender' in patient_data:
             patient_data['Gender_Male'] = 1 if patient_data['Gender'] == 'Male' else 0
             del patient_data['Gender']
        
        X = pd.DataFrame([patient_data])
        # Ensure all columns exist
        for col in self.feature_columns:
            if col not in X.columns:
                X[col] = 0
                
        prob = self.model.predict_proba(X[self.feature_columns])[0][1]
        return prob
    
    def get_importance(self):
        importances = self.model.feature_importances_
        return dict(zip(self.feature_columns, importances))

    def save(self, path="severity_model.pkl"):
        with open(path, "wb") as f:
            pickle.dump(self.model, f)
            
    def load(self, path="severity_model.pkl"):
        if os.path.exists(path):
            with open(path, "rb") as f:
                self.model = pickle.load(f)
        else:
            print("Model file not found.")

if __name__ == "__main__":
    df = pd.read_csv("../data/clinical_data.csv")
    model = SeverityModel()
    model.train(df)
    model.save("../models/severity_model.pkl")
