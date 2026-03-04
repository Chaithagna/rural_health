const i18next = require('i18next');
const i18nextMiddleware = require('i18next-http-middleware');

// Translation resources
const resources = {
  en: {
    translation: {
      risk: {
        low: 'Low',
        moderate: 'Moderate',
        high: 'High',
        critical: 'Critical'
      },
      recommendations: {
        home_care: 'Follow home care tips: rest, hydration, and over-the-counter medication if needed',
        preventive: 'Preventive measures: maintain hygiene, balanced diet, regular exercise',
        teleconsultation: 'Schedule a teleconsultation with a healthcare provider',
        hospital_visit: 'Visit your nearest Primary Health Center (PHC) or hospital',
        emergency: 'EMERGENCY: Immediate medical attention required! Call emergency services'
      },
      diseases: {
        malaria: 'Malaria',
        dengue: 'Dengue',
        typhoid: 'Typhoid',
        flu: 'Influenza',
        covid: 'COVID-19',
        pneumonia: 'Pneumonia'
      }
    }
  },
  te: {
    translation: {
      risk: {
        low: 'తక్కువ',
        moderate: 'మధ్యస్థం',
        high: 'ఎక్కువ',
        critical: 'క్రిటికల్'
      },
      recommendations: {
        home_care: 'ఇంటి సంరక్షణ చర్యలు పాటించండి: విశ్రాంతి, ద్రవాలు తీసుకోండి, అవసరమైతే ఓవర్-ది-కౌంటర్ మందులు వాడండి',
        preventive: 'నివారణ చర్యలు: పరిశుభ్రత పాటించండి, సమతుల్య ఆహారం, క్రమం తప్పకుండా వ్యాయామం',
        teleconsultation: 'ఆరోగ్య సంరక్షణ ప్రదాతతో టెలికన్సల్టేషన్ షెడ్యూల్ చేయండి',
        hospital_visit: 'మీ సమీప ప్రాథమిక ఆరోగ్య కేంద్రం లేదా ఆసుపత్రిని సందర్శించండి',
        emergency: 'అత్యవసరం: వెంటనే వైద్య సహాయం అవసరం! అంబులెన్స్ కు కాల్ చేయండి'
      }
    }
  },
  hi: {
    translation: {
      risk: {
        low: 'कम',
        moderate: 'मध्यम',
        high: 'उच्च',
        critical: 'गंभीर'
      },
      recommendations: {
        home_care: 'घर की देखभाल के उपायों का पालन करें: आराम, हाइड्रेशन, और आवश्यकता होने पर ओवर-द-काउंटर दवा',
        preventive: 'निवारक उपाय: स्वच्छता बनाए रखें, संतुलित आहार, नियमित व्यायाम',
        teleconsultation: 'स्वास्थ्य सेवा प्रदाता के साथ टेलीकंसल्टेशन शेड्यूल करें',
        hospital_visit: 'अपने निकटतम प्राथमिक स्वास्थ्य केंद्र या अस्पताल जाएं',
        emergency: 'आपातकालीन: तत्काल चिकित्सा ध्यान आवश्यक! आपातकालीन सेवाओं को कॉल करें'
      }
    }
  }
};

i18next
  .use(i18nextMiddleware.LanguageDetector)
  .init({
    resources,
    fallbackLng: 'en',
    preload: ['en', 'te', 'hi'],
    detection: {
      order: ['querystring', 'cookie', 'header'],
      caches: ['cookie']
    }
  });

module.exports = i18next;