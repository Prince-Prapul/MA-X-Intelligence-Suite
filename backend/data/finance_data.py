
import pandas as pd
import numpy as np
import os

def generate_credit_data(n_samples=1000, output_path="backend/data/credit_data.csv"):
    np.random.seed(42)
    
    # Features
    # Credit Score: 300-850
    credit_scores = np.random.normal(650, 100, n_samples)
    credit_scores = np.clip(credit_scores, 300, 850)
    
    # Annual Income: 30k - 200k
    income = np.random.exponential(50000, n_samples) + 30000
    
    # Debt to Income Ratio: 0 - 1
    dti = np.random.beta(2, 5, n_samples)
    
    # Years of Credit History: 0 - 30
    credit_history = np.random.poisson(8, n_samples)
    
    # Number of Open Accounts: 1 - 20
    open_acc = np.random.poisson(5, n_samples) + 1
    
    # Derogatory Marks: 0 - 5 (Zero inflated)
    derog = np.random.poisson(0.5, n_samples)
    
    # Target: Default (1) or Pay (0)
    # Logic: Lower score, higher DTI, lower income -> higher risk
    
    # Normalize for scoring
    score_norm = (credit_scores - 300) / 550
    income_log = np.log1p(income)
    
    # Synthetic Linear Combination for Log Odds
    logits = (
        -4.0 * score_norm +       # Higher score -> Lower risk
        3.0 * dti +               # Higher DTI -> Higher risk
        -0.5 * (income_log - 10) + # Higher income -> Lower risk
        -0.1 * credit_history +   # Longer history -> Lower risk
        0.5 * derog               # More bad marks -> Higher risk
    )
    
    probabilities = 1 / (1 + np.exp(-logits))
    defaults = np.random.binomial(1, probabilities)
    
    df = pd.DataFrame({
        "CreditScore": credit_scores.astype(int),
        "AnnualIncome": income.astype(int),
        "DebtToIncome": dti.round(2),
        "CreditHistoryYears": credit_history,
        "OpenAccounts": open_acc,
        "DerogatoryMarks": derog,
        "Default": defaults
    })
    
    # Ensure directory exists
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    df.to_csv(output_path, index=False)
    print(f"Generated {n_samples} credit records to {output_path}")

if __name__ == "__main__":
    generate_credit_data()
