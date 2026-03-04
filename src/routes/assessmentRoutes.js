const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { analyzeAssessment, getHistory } = require('../controllers/assessmentController');
const { protect } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');
const { apiLimiter } = require('../middleware/rateLimiter');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'image') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Not an image! Please upload an image.'), false);
    }
  } else if (file.fieldname === 'voice') {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid audio format!'), false);
    }
  } else {
    cb(new Error('Unexpected field'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 // 5MB default
  }
});

// Assessment routes
router.post(
  '/analyze',
  protect,
  apiLimiter,
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'voice', maxCount: 1 }
  ]),
  validate(schemas.assessment),
  analyzeAssessment
);

router.get('/history', protect, apiLimiter, getHistory);

module.exports = router;