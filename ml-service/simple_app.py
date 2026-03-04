from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict
import uvicorn
import random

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
    topContributingSymptoms: List[Dict]
    explanation: str

# Symptom-disease mapping
DISEASE_SYMPTOMS = {
    "Malaria": ["fever", "headache", "chills", "sweating", "nausea", "vomiting"],
    "Dengue": ["fever", "headache", "joint pain", "muscle pain", "rash", "nausea"],
    "Common Cold": ["runny nose", "sneezing", "cough", "sore throat"],
    "Influenza": ["fever", "cough", "sore throat", "fatigue", "body aches"],
    "COVID-19": ["fever", "cough", "loss of taste", "loss of smell", "fatigue"]
}

@app.get("/")
async def root():
    return {"message": "ML Service is running", "status": "active"}

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "ml-service"}

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    # Simple prediction logic for demo
    symptoms_lower = request.symptoms.lower()
    
    # Default prediction
    predicted_disease = "Common Cold"
    confidence = 75.5
    risk_score = 35
    
    # Check for keywords
    if "fever" in symptoms_lower and "headache" in symptoms_lower:
        if "chills" in symptoms_lower:
            predicted_disease = "Malaria"
            confidence = 82.3
            risk_score = 65
        elif "joint" in symptoms_lower:
            predicted_disease = "Dengue"
            confidence = 78.9
            risk_score = 58
    
    # Age adjustment
    if request.age > 60:
        risk_score += 15
    elif request.age < 5:
        risk_score += 10
    
    # Cap risk score
    risk_score = min(risk_score, 100)
    
    # Top symptoms
    top_symptoms = [
        {"symptom": "fever", "weightage": 85},
        {"symptom": "headache", "weightage": 70},
        {"symptom": "fatigue", "weightage": 45}
    ]
    
    explanation = f"Based on your symptoms, you may have {predicted_disease}. "
    explanation += f"Risk level is {'high' if risk_score > 60 else 'moderate' if risk_score > 30 else 'low'}."
    
    return PredictionResponse(
        predictedDisease=predicted_disease,
        riskScore=risk_score,
        confidenceScore=confidence,
        topContributingSymptoms=top_symptoms,
        explanation=explanation
    )

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
