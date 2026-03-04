"""
FastAPI ML Service for Disease Prediction
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
import pandas as pd
from typing import List, Optional
import uvicorn

# Load trained model and encoders
try:
    model = joblib.load('model.pkl')
    symptom_encoder = joblib.load('symptom_encoder.pkl')
    disease_encoder = joblib.load('disease_encoder.pkl')
    print("Model loaded successfully!")
except FileNotFoundError:
    print("Model files not found. Please run train_model.py first")
    model = None
    symptom_encoder = None
    disease_encoder = None

app = FastAPI(title="Disease Prediction ML Service")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictionRequest(BaseModel):
    symptoms: str
    age: int
    location: str
    timestamp: Optional[str] = None

class PredictionResponse(BaseModel):
    predictedDisease: str
    riskScore: float
    confidenceScore: float
    topContributingSymptoms: List[dict]
    explanation: str

def extract_symptoms_from_text(symptoms_text):
    """
    Extract symptoms from natural language text
    """
    # Common symptom keywords
    symptom_keywords = [
        'fever', 'cough', 'headache', 'fatigue', 'nausea', 'vomiting',
        'diarrhea', 'chest pain', 'shortness of breath', 'rash', 'joint pain',
        'muscle pain', 'sore throat', 'runny nose', 'congestion', 'chills',
        'sweating', 'weakness', 'loss of appetite', 'weight loss'
    ]
    
    symptoms_text = symptoms_text.lower()
    found_symptoms = []
    
    for symptom in symptom_keywords:
        if symptom in symptoms_text:
            found_symptoms.append(symptom)
    
    return found_symptoms

def calculate_risk_score(disease_prob, age, location):
    """
    Calculate risk score based on disease probability and patient factors
    """
    base_risk = disease_prob * 100
    
    # Age factor
    if age > 60:
        base_risk += 15
    elif age < 5:
        base_risk += 10
    
    # Location factor (simplified)
    rural_keywords = ['village', 'rural', 'gram']
    if any(keyword in location.lower() for keyword in rural_keywords):
        if disease_prob > 0.5:  # Higher risk for rural areas for certain diseases
            base_risk += 10
    
    # Cap at 100
    return min(base_risk, 100)

@app.get("/")
async def root():
    return {
        "message": "Disease Prediction ML Service",
        "status": "active",
        "model_loaded": model is not None
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    """
    Predict disease based on symptoms and patient information
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        # Extract symptoms from text
        extracted_symptoms = extract_symptoms_from_text(request.symptoms)
        
        if not extracted_symptoms:
            raise HTTPException(status_code=400, detail="No symptoms detected")
        
        # Convert symptoms to feature vector
        symptom_vector = symptom_encoder.transform([extracted_symptoms])
        
        # Add additional features (age risk, location risk)
        additional_features = np.array([[1 if request.age > 60 else 0, 
                                         1 if 'rural' in request.location.lower() else 0]])
        
        # Combine features - symptom_vector is already an ndarray from MultiLabelBinarizer
        if hasattr(symptom_vector, 'toarray'):
            symptom_array = symptom_vector.toarray()
        else:
            symptom_array = symptom_vector
            
        X = np.hstack([symptom_array, additional_features])
        
        # Get prediction probabilities
        probabilities = model.predict_proba(X)[0]
        
        # Get top 3 predictions
        top_3_idx = np.argsort(probabilities)[-3:][::-1]
        
        # Get the top prediction
        top_idx = top_3_idx[0]
        predicted_disease = disease_encoder.inverse_transform([top_idx])[0]
        confidence = probabilities[top_idx] * 100
        
        # Calculate risk score
        risk_score = calculate_risk_score(probabilities[top_idx], request.age, request.location)
        
        # Get top contributing symptoms
        feature_importance = model.feature_importances_
        
        # Get symptom names from encoder
        symptom_names = symptom_encoder.classes_.tolist() + ['age_risk', 'location_risk']
        
        # Create symptom importance pairs
        symptom_importance = list(zip(symptom_names[:len(symptom_encoder.classes_)], 
                                     feature_importance[:len(symptom_encoder.classes_)]))
        
        # Sort by importance and take top 5
        top_symptoms = sorted(symptom_importance, key=lambda x: x[1], reverse=True)[:5]
        
        top_contributing = [
            {"symptom": symptom, "weightage": round(importance * 100, 2)}
            for symptom, importance in top_symptoms
        ]
        
        # Generate explanation
        explanation = f"Based on the symptoms: {', '.join(extracted_symptoms)}. "
        explanation += f"The model predicts {predicted_disease} with {confidence:.1f}% confidence. "
        
        if risk_score > 70:
            explanation += "High risk factors detected including age and location considerations."
        elif risk_score > 40:
            explanation += "Moderate risk factors present."
        else:
            explanation += "Low risk factors detected."
        
        return PredictionResponse(
            predictedDisease=predicted_disease,
            riskScore=round(risk_score, 2),
            confidenceScore=round(confidence, 2),
            topContributingSymptoms=top_contributing,
            explanation=explanation
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "symptoms_encoded": len(symptom_encoder.classes_) if symptom_encoder else 0,
        "diseases": len(disease_encoder.classes_) if disease_encoder else 0
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)