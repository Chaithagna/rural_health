const mongoose = require('mongoose');

const healthAssessmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [0, 'Age cannot be negative'],
    max: [150, 'Please enter a valid age']
  },
  profession: {
    type: String,
    required: [true, 'Profession is required'],
    trim: true,
    maxlength: [100, 'Profession cannot exceed 100 characters']
  },
  location: {
    village: String,
    town: String,
    district: String,
    state: String,
    fullAddress: String
  },
  symptoms: {
    type: String,
    required: [true, 'Symptoms description is required'],
    trim: true
  },
  imageUrl: {
    type: String,
    default: null
  },
  voiceTranscript: {
    type: String,
    default: null
  },
  predictedDisease: {
    type: String,
    required: true
  },
  riskScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  riskLevel: {
    type: String,
    enum: ['Low', 'Moderate', 'High', 'Critical'],
    required: true
  },
  explanation: {
    type: String,
    required: true
  },
  confidenceScore: {
    type: Number,
    min: 0,
    max: 100
  },
  topContributingSymptoms: [{
    symptom: String,
    weightage: Number
  }],
  recommendations: [{
    type: String
  }],
  language: {
    type: String,
    enum: ['en', 'te', 'hi'],
    default: 'en'
  },
  metadata: {
    ipAddress: String,
    userAgent: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
healthAssessmentSchema.index({ userId: 1, createdAt: -1 });
healthAssessmentSchema.index({ riskLevel: 1 });
healthAssessmentSchema.index({ location: 'text', symptoms: 'text' });

module.exports = mongoose.model('HealthAssessment', healthAssessmentSchema);