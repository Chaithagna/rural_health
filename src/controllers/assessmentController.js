const HealthAssessment = require('../models/HealthAssessment');
const mlService = require('../services/mlService');
const translationService = require('../services/translationService');
const voiceService = require('../services/voiceService');
const path = require('path');
const fs = require('fs');

// @desc    Analyze health assessment
// @route   POST /api/assessment/analyze
// @access  Private
const analyzeAssessment = async (req, res, next) => {
  try {
    const { age, profession, location, symptoms, language } = req.body;
    
    // Handle voice input if present
    let voiceTranscript = null;
    if (req.files && req.files.voice) {
      const voiceFile = req.files.voice[0];
      const transcription = await voiceService.transcribeAudio(voiceFile.path, language);
      voiceTranscript = transcription.transcript;
      
      // Append voice transcript to symptoms for better analysis
      if (transcription.success) {
        req.body.symptoms += ` ${transcription.transcript}`;
      }
    }

    // Handle image upload (placeholder for now)
    let imageUrl = null;
    if (req.files && req.files.image) {
      const imageFile = req.files.image[0];
      imageUrl = `/uploads/${imageFile.filename}`;
      // In production, implement image analysis here
    }

    // Get ML prediction
    const prediction = await mlService.predictDisease(
      req.body.symptoms,
      age,
      location
    );

    // Determine risk level
    const riskLevel = getRiskLevel(prediction.riskScore);

    // Generate explanation
    const explanation = generateExplanation(
      prediction.predictedDisease,
      prediction.topContributingSymptoms,
      age,
      location
    );

    // Get recommendations based on risk level
    const targetLanguage = language || translationService.getLanguageFromLocation(location);
    const recommendations = translationService.getRecommendations(riskLevel, targetLanguage);

    // Create health assessment record
    const assessment = await HealthAssessment.create({
      userId: req.user.id,
      age,
      profession,
      location,
      symptoms: req.body.symptoms,
      imageUrl,
      voiceTranscript,
      predictedDisease: prediction.predictedDisease,
      riskScore: prediction.riskScore,
      riskLevel,
      explanation,
      confidenceScore: prediction.confidenceScore || 85,
      topContributingSymptoms: prediction.topContributingSymptoms || [],
      recommendations,
      language: targetLanguage,
      metadata: {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });

    // Clean up uploaded files
    if (req.files) {
      if (req.files.voice) {
        fs.unlinkSync(req.files.voice[0].path);
      }
    }

    res.status(200).json({
      success: true,
      data: {
        predictedDisease: assessment.predictedDisease,
        riskScore: assessment.riskScore,
        riskLevel: assessment.riskLevel,
        explanation: assessment.explanation,
        recommendations: assessment.recommendations,
        confidenceScore: assessment.confidenceScore,
        language: assessment.language
      }
    });
  } catch (error) {
    // Clean up files on error
    if (req.files) {
      Object.keys(req.files).forEach(key => {
        req.files[key].forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        });
      });
    }
    next(error);
  }
};

// @desc    Get user's assessment history
// @route   GET /api/assessment/history
// @access  Private
const getHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const assessments = await HealthAssessment.find({ userId: req.user.id })
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    const total = await HealthAssessment.countDocuments({ userId: req.user.id });

    res.status(200).json({
      success: true,
      data: assessments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Helper functions
const getRiskLevel = (score) => {
  if (score <= 20) return 'Low';
  if (score <= 40) return 'Moderate';
  if (score <= 70) return 'High';
  return 'Critical';
};

const generateExplanation = (disease, symptoms, age, location) => {
  const symptomList = symptoms.map(s => s.symptom).join(', ');
  let explanation = `Based on the symptoms (${symptomList}), `;
  
  explanation += `the system predicts ${disease}. `;
  
  if (age > 60) {
    explanation += 'Age above 60 increases risk severity. ';
  } else if (age < 5) {
    explanation += 'Young age increases vulnerability. ';
  }
  
  if (location.village && (disease === 'Malaria' || disease === 'Dengue')) {
    explanation += 'Rural location with possible mosquito exposure increases risk. ';
  }
  
  return explanation;
};

module.exports = {
  analyzeAssessment,
  getHistory
};