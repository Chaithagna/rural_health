const i18next = require('../config/i18n');

class TranslationService {
  getLanguageFromLocation(location) {
    // Map Indian states to languages
    const languageMap = {
      'Andhra Pradesh': 'te',
      'Telangana': 'te',
      'Tamil Nadu': 'ta',
      'Karnataka': 'kn',
      'Kerala': 'ml',
      'Maharashtra': 'mr',
      'Gujarat': 'gu',
      'Punjab': 'pa',
      'West Bengal': 'bn',
      'Uttar Pradesh': 'hi',
      'Madhya Pradesh': 'hi',
      'Rajasthan': 'hi',
      'Bihar': 'hi',
      'Haryana': 'hi'
    };

    return languageMap[location.state] || 'en';
  }

  translate(text, targetLang, sourceLang = 'en') {
    // For hackathon, using i18next with predefined translations
    // In production, use Google Translate API or similar
    return i18next.t(text, { lng: targetLang });
  }

  getRecommendations(riskLevel, language) {
    const recommendations = [];
    
    if (riskLevel === 'Low' || riskLevel === 'Moderate') {
      recommendations.push(
        i18next.t('recommendations.home_care', { lng: language }),
        i18next.t('recommendations.preventive', { lng: language })
      );
    } else {
      recommendations.push(
        i18next.t('recommendations.teleconsultation', { lng: language })
      );
      
      if (riskLevel === 'High') {
        recommendations.push(
          i18next.t('recommendations.hospital_visit', { lng: language })
        );
      } else if (riskLevel === 'Critical') {
        recommendations.push(
          i18next.t('recommendations.emergency', { lng: language })
        );
      }
    }
    
    return recommendations;
  }
}

module.exports = new TranslationService();