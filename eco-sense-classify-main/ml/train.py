import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import joblib
import os

# Create directory if it doesn't exist
os.makedirs('ml/model', exist_ok=True)

def generate_synthetic_data(n_samples=2000):
    np.random.seed(42)
    
    # Generate random sensor data
    metal_content = np.random.uniform(0, 100, n_samples)
    weight = np.random.uniform(0.1, 50, n_samples)
    toxicity_level = np.random.uniform(0, 1000, n_samples)
    temperature = np.random.uniform(10, 100, n_samples)
    
    data = pd.DataFrame({
        'metal_content': metal_content,
        'weight': weight,
        'toxicity_level': toxicity_level,
        'temperature': temperature
    })
    
    # Label generation based on heuristic logic from src/lib/classifier.ts
    def classify(row):
        scores = {
            'Battery': 0,
            'PCB': 0,
            'Plastic': 0,
            'Metal Scrap': 0,
            'Mixed Waste': 10 # Baseline
        }
        
        # Toxicity
        if row['toxicity_level'] > 500: scores['Battery'] += 40
        elif row['toxicity_level'] > 200: scores['Battery'] += 20
        if row['toxicity_level'] > 300: scores['PCB'] += 15
        
        # Metal content
        if row['metal_content'] > 70: scores['Metal Scrap'] += 45
        elif row['metal_content'] > 40: scores['PCB'] += 35
        elif row['metal_content'] < 20: scores['Plastic'] += 40
        
        # Weight
        if row['weight'] > 10: scores['Metal Scrap'] += 15
        if row['weight'] < 1: scores['Battery'] += 10
        if row['weight'] < 0.5: scores['Plastic'] += 10
        
        # Temperature
        if row['temperature'] > 80: scores['Battery'] += 15
        if row['temperature'] > 50: scores['Metal Scrap'] += 10
        
        # Determine top category
        return max(scores, key=scores.get)

    data['category'] = data.apply(classify, axis=1)
    return data

print("Generating synthetic data...")
df = generate_synthetic_data()

X = df.drop('category', axis=1)
y = df['category']

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Scale features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Train model
print("Training Random Forest model...")
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train_scaled, y_train)

# Accuracy
accuracy = model.score(X_test_scaled, y_test)
print(f"Model Accuracy: {accuracy:.4f}")

# Save model and scaler
joblib.dump(model, 'ml/model/model.pkl')
joblib.dump(scaler, 'ml/model/scaler.pkl')
print("Model and scaler saved to ml/model/")
