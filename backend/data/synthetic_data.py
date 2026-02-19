
import pandas as pd
import numpy as np
import random

def generate_clinical_data(num_patients=1000):
    """
    Generates synthetic clinical data for readmission risk modeling.
    """
    np.random.seed(42)
    ids = [f"P{str(i).zfill(5)}" for i in range(num_patients)]
    
    age = np.random.normal(loc=65, scale=15, size=num_patients).astype(int)
    age = np.clip(age, 18, 95)
    
    gender = np.random.choice(['Male', 'Female'], size=num_patients)
    
    # Comorbidities (0=No, 1=Yes)
    diabetes = np.random.choice([0, 1], size=num_patients, p=[0.7, 0.3])
    hypertension = np.random.choice([0, 1], size=num_patients, p=[0.6, 0.4])
    heart_failure = np.random.choice([0, 1], size=num_patients, p=[0.8, 0.2])
    
    # Number of previous admissions
    prev_admissions = np.random.poisson(lam=1.5, size=num_patients)
    
    # Length of stay (days)
    los = np.random.gamma(shape=2, scale=2, size=num_patients).astype(int) + 1
    
    # Target: Readmission within 30 days (0=No, 1=Yes)
    # logic: older, more comorbidities, more prev admissions -> higher risk
    risk_score = (
        (age - 50) * 0.01 + 
        diabetes * 0.5 + 
        hypertension * 0.3 + 
        heart_failure * 0.8 + 
        prev_admissions * 0.4 +
        np.random.normal(0, 0.5, size=num_patients)
    )
    prob = 1 / (1 + np.exp(-risk_score))
    readmitted = (np.random.rand(num_patients) < prob).astype(int)
    
    df = pd.DataFrame({
        'PatientID': ids,
        'Age': age,
        'Gender': gender,
        'Diabetes': diabetes,
        'Hypertension': hypertension,
        'HeartFailure': heart_failure,
        'PrevAdmissions': prev_admissions,
        'LOS': los,
        'Readmitted': readmitted
    })
    
    return df

def generate_genomic_data(num_sample=500):
    """
    Generates synthetic genomic data (LUAD focus) for survival analysis.
    """
    np.random.seed(42)
    ids = [f"TCGA-LUAD-{str(i).zfill(4)}" for i in range(num_sample)]
    
    # Gene Expression Levels (Log2 transformed)
    # Simulating specific genes known in LUAD
    genes = ['EGFR', 'KRAS', 'TP53', 'STK11', 'KEAP1']
    gene_data = {gene: np.random.normal(loc=5, scale=2, size=num_sample) for gene in genes}
    
    # DNA Methylation (Beta values 0-1)
    methylation_sites = ['cg001', 'cg002', 'cg003']
    meth_data = {site: np.random.beta(a=2, b=2, size=num_sample) for site in methylation_sites}
    
    # Clinical covariates for survival
    stage = np.random.choice(['I', 'II', 'III', 'IV'], size=num_sample, p=[0.4, 0.3, 0.2, 0.1])
    
    # Generate Survival Time and Event
    # High EGFR/KRAS/Stage -> Lower survival
    base_hazard = 0.001
    hazard_mult = np.exp(
        (gene_data['KRAS'] - 5) * 0.1 + 
        (gene_data['TP53'] - 5) * 0.05 +
        (pd.Series(stage).map({'I': 0, 'II': 0.5, 'III': 1.0, 'IV': 1.5}))
    )
    
    # Weibull distribution for survival times
    T = np.random.weibull(a=1.5, size=num_sample) / (base_hazard * hazard_mult)
    T = np.clip(T, 1, 3000) # Days
    
    # Censoring
    C = np.random.exponential(scale=2000, size=num_sample)
    
    time = np.minimum(T, C)
    event = (T <= C).astype(int) # 1 if event observed (death), 0 if censored
    
    df = pd.DataFrame({
        'SampleID': ids,
        'Stage': stage,
        'Time': time,
        'Event': event,
        **gene_data,
        **meth_data
    })
    
    return df

if __name__ == "__main__":
    print("Generating Clinical Data...")
    clinical_df = generate_clinical_data()
    clinical_df.to_csv("clinical_data.csv", index=False)
    print("Clinical Data saved to clinical_data.csv")
    
    print("Generating Genomic Data...")
    genomic_df = generate_genomic_data()
    genomic_df.to_csv("genomic_data.csv", index=False)
    print("Genomic Data saved to genomic_data.csv")
