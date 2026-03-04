"""
ML Model Training Script for Disease Prediction
Using Kaggle Dataset: Disease Symptom Prediction Dataset
Dataset Link: https://www.kaggle.com/datasets/itachi9604/disease-symptom-description-dataset
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, MultiLabelBinarizer
from sklearn.metrics import classification_report, accuracy_score
import joblib
import warnings
warnings.filterwarnings('ignore')

def load_and_preprocess_data():
    """
    Load and preprocess the Kaggle dataset
    For hackathon, we'll create a sample dataset structure with multiple samples per disease
    """
    
    # Sample data structure (replace with actual Kaggle dataset loading)
    # Create multiple samples for each disease for proper training
    diseases = ['Malaria', 'Dengue', 'Typhoid', 'Common Cold', 'Influenza', 
               'Pneumonia', 'COVID-19', 'Chicken Pox', 'Measles', 'Tuberculosis']
    
    base_symptoms = [
        'fever,headache,chills,sweating,nausea,vomiting',
        'fever,headache,joint pain,muscle pain,rash,nausea',
        'fever,headache,stomach pain,constipation,diarrhea,weakness',
        'runny nose,sneezing,cough,sore throat,congestion',
        'fever,cough,sore throat,fatigue,body aches,headache',
        'cough,fever,chills,difficulty breathing,chest pain',
        'fever,cough,loss of taste,loss of smell,fatigue',
        'rash,fever,fatigue,headache,loss of appetite',
        'fever,rash,cough,runny nose,red eyes',
        'cough,chest pain,fever,night sweats,weight loss'
    ]
    
    # Generate 10 variations for each disease (100 samples total)
    data = {'disease': [], 'symptoms': []}
    
    for i, disease in enumerate(diseases):
        base_symptom = base_symptoms[i]
        symptom_list = base_symptom.split(',')
        
        # Create 10 variations per disease
        for _ in range(10):
            # Randomly select 4-6 symptoms from the base symptoms
            num_symptoms = np.random.randint(4, len(symptom_list) + 1)
            selected = np.random.choice(symptom_list, num_symptoms, replace=False)
            data['disease'].append(disease)
            data['symptoms'].append(','.join(selected))
    
    df = pd.DataFrame(data)
    
    # Process symptoms
    df['symptoms_list'] = df['symptoms'].apply(lambda x: [s.strip() for s in x.split(',')])
    
    # Multi-label binarize symptoms
    mlb = MultiLabelBinarizer()
    symptom_features = mlb.fit_transform(df['symptoms_list'])
    
    # Create feature dataframe
    feature_df = pd.DataFrame(symptom_features, columns=mlb.classes_)
    
    # Add age risk factor (simplified for demo)
    feature_df['age_risk'] = np.random.randint(0, 2, len(feature_df))
    
    # Add location risk factor
    feature_df['rural_risk'] = np.random.randint(0, 2, len(feature_df))
    
    # Encode target
    le_disease = LabelEncoder()
    y = le_disease.fit_transform(df['disease'])
    
    return feature_df, y, mlb, le_disease

def train_model():
    """
    Train Random Forest model for disease prediction
    """
    print("Loading and preprocessing data...")
    X, y, mlb, le_disease = load_and_preprocess_data()
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    # Train Random Forest model
    print("Training Random Forest model...")
    rf_model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        random_state=42,
        n_jobs=-1
    )
    
    rf_model.fit(X_train, y_train)
    
    # Evaluate model
    y_pred = rf_model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Model Accuracy: {accuracy:.4f}")
    
    # Print classification report
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=le_disease.classes_))
    
    # Save model and encoders
    print("\nSaving model and encoders...")
    joblib.dump(rf_model, 'model.pkl')
    joblib.dump(mlb, 'symptom_encoder.pkl')
    joblib.dump(le_disease, 'disease_encoder.pkl')
    
    print("Training completed successfully!")
    
    return rf_model, mlb, le_disease

if __name__ == "__main__":
    train_model()