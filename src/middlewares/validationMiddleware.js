const Joi = require('joi');
const logger = require('../config/logger');

/**
 * Validation middleware factory
 * @param {Object} schema - Joi validation schema
 * @param {string} property - Property to validate (body, query, params)
 * @returns {Function} Express middleware function
 */
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }));

      logger.warn('Validation failed', {
        property,
        errors,
        endpoint: req.originalUrl,
        method: req.method
      });

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Replace the original property with the validated value
    req[property] = value;
    next();
  };
};

/**
 * Validation schemas
 */
const schemas = {
  // Authentication schemas
  register: Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).required()
      .messages({
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      }),
    phone: Joi.string().pattern(/^\+?[1-9]\d{10,14}$/).required()
      .messages({
        'string.pattern.base': 'Please provide a valid phone number'
      }),
    role: Joi.string().valid('customer', 'mechanic').required()
  }),

  login: Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().required(),
    rememberMe: Joi.boolean().default(false)
  }),

  verifyOTP: Joi.object({
    email: Joi.string().email().lowercase().required(),
    otp: Joi.string().length(6).pattern(/^\d+$/).required()
  }),

  verifyLoginOTP: Joi.object({
    email: Joi.string().email().lowercase().required(),
    otp: Joi.string().length(6).pattern(/^\d+$/).required()
  }),

  resendLoginOTP: Joi.object({
    email: Joi.string().email().lowercase().required()
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().lowercase().required()
  }),

  resetPassword: Joi.object({
    email: Joi.string().email().lowercase().required(),
    otp: Joi.string().length(6).pattern(/^\d+$/).required(),
    newPassword: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).required()
  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().required()
  }),

  // Service request schema
  serviceRequest: Joi.object({
    issueType: Joi.string().valid(
      'flat_tire',
      'battery_dead',
      'engine_trouble',
      'fuel_empty',
      'key_locked',
      'accident',
      'overheating',
      'brake_failure',
      'transmission_issue',
      'other'
    ).required(),
    description: Joi.string().trim().max(500).required(),
    vehicleInfo: Joi.object({
      type: Joi.string().valid('car', 'motorcycle', 'truck', 'bus', 'other').required(),
      make: Joi.string(),
      model: Joi.string().required(),
      year: Joi.number().min(1900).max(new Date().getFullYear() + 1),
      plate: Joi.string().required()
    }).required(),
    location: Joi.object({
      lat: Joi.number().min(-90).max(90).required(),
      lng: Joi.number().min(-180).max(180).required(),
      address: Joi.string().trim().max(200).required()
    }).required(),
    priority: Joi.string().valid('low', 'medium', 'high', 'emergency').default('medium'),
    broadcastRadius: Joi.number().min(1).max(50).default(10)
  }),

  // Profile schemas
  updateProfile: Joi.object({
    name: Joi.string().trim().min(2).max(50),
    phone: Joi.string().pattern(/^\+?[1-9]\d{10,14}$/),
    address: Joi.object({
      street: Joi.string().trim().max(100),
      city: Joi.string().trim().max(50),
      state: Joi.string().trim().max(50),
      country: Joi.string().trim().max(50),
      zipCode: Joi.string().trim().max(10)
    })
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).required()
  }),

  // Review schema
  review: Joi.object({
    serviceRequestId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().trim().max(500),
    categories: Joi.object({
      timeliness: Joi.number().integer().min(1).max(5),
      professionalism: Joi.number().integer().min(1).max(5),
      quality: Joi.number().integer().min(1).max(5),
      communication: Joi.number().integer().min(1).max(5)
    })
  }),

  // Payment schema
  payment: Joi.object({
    serviceRequestId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
    amount: Joi.number().min(0.01).required(),
    currency: Joi.string().length(3).uppercase().default('USD'),
    paymentMethod: Joi.string().valid('card', 'wallet', 'upi').required(),
    tip: Joi.number().min(0).default(0)
  })
};

module.exports = {
  validate,
  schemas
};
