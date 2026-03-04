const axios = require('axios');
const FormData = require('form-data');

class MLService {
  constructor() {
    this.baseURL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
  }

  async predictDisease(symptoms, age, location) {
    try {
      const response = await axios.post(`${this.baseURL}/predict`, {
        symptoms,
        age,
        location: location.district,
        timestamp: new Date().toISOString()
      });

      return response.data;
    } catch (error) {
      console.error('ML Service Error:', error.message);
      
      // Fallback prediction logic if ML service is unavailable
      return this.fallbackPrediction(symptoms, age, location);
    }
  }

  fallbackPrediction(symptoms, age, location) {
    // Simple rule-based fallback for hackathon demo
    const symptoms_lower = symptoms.toLowerCase();
    let predictedDisease = 'Common Cold';
    let riskScore = 25;
    let confidence = 60;

    // Basic keyword matching
    if (symptoms_lower.includes('fever') && symptoms_lower.includes('headache')) {
      if (symptoms_lower.includes('vomiting')) {
        predictedDisease = 'Malaria';
        riskScore = 65;
        confidence = 75;
      } else if (symptoms_lower.includes('joint pain') || symptoms_lower.includes('muscle pain')) {
        predictedDisease = 'Dengue';
        riskScore = 70;
        confidence = 80;
      }
    } else if (symptoms_lower.includes('cough') && symptoms_lower.includes('fever')) {
      if (symptoms_lower.includes('difficulty breathing')) {
        predictedDisease = 'Pneumonia';
        riskScore = 75;
        confidence = 70;
      } else {
        predictedDisease = 'Influenza';
        riskScore = 45;
        confidence = 65;
      }
    }

    // Age factor adjustment
    if (age > 60 || age < 5) {
      riskScore += 15;
    }

    // Location factor (assuming rural areas might have higher risk for vector-borne diseases)
    if (location.village && !location.city) {
      if (predictedDisease === 'Malaria' || predictedDisease === 'Dengue') {
        riskScore += 10;
      }
    }

    // Cap risk score at 100
    riskScore = Math.min(riskScore, 100);

    return {
      predictedDisease,
      riskScore,
      confidenceScore: confidence,
      topContributingSymptoms: this.extractSymptoms(symptoms)
    };
  }

  extractSymptoms(symptoms) {
    const commonSymptoms = ['fever', 'cough', 'headache', 'fatigue', 'nausea', 
                           'vomiting', 'diarrhea', 'chest pain', 'shortness of breath'];
    
    const foundSymptoms = [];
    const words = symptoms.toLowerCase().split(' ');
    
    commonSymptoms.forEach(symptom => {
      if (symptoms.toLowerCase().includes(symptom)) {
        foundSymptoms.push({
          symptom,
          weightage: Math.floor(Math.random() * 30) + 10 // Random weightage for demo
        });
      }
    });

    return foundSymptoms.slice(0, 5); // Return top 5 symptoms
  }
}

module.exports = new MLService();