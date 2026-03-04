const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path[0],
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        errors
      });
    }
    
    next();
  };
};

// Validation schemas
const schemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    preferredLanguage: Joi.string().valid('en', 'te', 'hi').default('en')
  }),
  
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),
  
  assessment: Joi.object({
    age: Joi.number().min(0).max(150).required(),
    profession: Joi.string().max(100).required(),
    location: Joi.object({
      village: Joi.string().allow(''),
      town: Joi.string().allow(''),
      district: Joi.string().required(),
      state: Joi.string().required()
    }).required(),
    symptoms: Joi.string().required().max(2000),
    language: Joi.string().valid('en', 'te', 'hi').default('en')
  })
};

module.exports = { validate, schemas };