/**
 * Validation middleware for Customer Management API
 */

const { body, param, query, validationResult } = require('express-validator');

// Custom validation functions
const isValidPhoneNumber = (value) => {
  if (!value) return false;
  // Allows various phone number formats with optional country code
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(value.replace(/\s/g, ''));
};

const isValidPinCode = (value) => {
  if (!value) return false;
  // 6-digit PIN code validation for India
  const pinCodeRegex = /^\d{6}$/;
  return pinCodeRegex.test(value);
};

const isNameValid = (value) => {
  if (!value) return false;
  // Name should contain only letters, spaces, and common name characters
  const nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
  return nameRegex.test(value) && value.length >= 2 && value.length <= 50;
};

// Validation rules
const customerValidationRules = {
  create: [
    body('first_name')
      .notEmpty()
      .withMessage('First name is required')
      .isLength({ min: 2, max: 50 })
      .withMessage('First name must be between 2 and 50 characters')
      .custom(isNameValid)
      .withMessage('First name contains invalid characters'),
    
    body('last_name')
      .notEmpty()
      .withMessage('Last name is required')
      .isLength({ min: 2, max: 50 })
      .withMessage('Last name must be between 2 and 50 characters')
      .custom(isNameValid)
      .withMessage('Last name contains invalid characters'),
    
    body('phone_number')
      .notEmpty()
      .withMessage('Phone number is required')
      .custom(isValidPhoneNumber)
      .withMessage('Please provide a valid phone number')
      .isLength({ max: 15 })
      .withMessage('Phone number must not exceed 15 characters')
  ],

  update: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid customer ID'),
    
    body('first_name')
      .optional()
      .isLength({ min: 2, max: 50 })
      .withMessage('First name must be between 2 and 50 characters')
      .custom(isNameValid)
      .withMessage('First name contains invalid characters'),
    
    body('last_name')
      .optional()
      .isLength({ min: 2, max: 50 })
      .withMessage('Last name must be between 2 and 50 characters')
      .custom(isNameValid)
      .withMessage('Last name contains invalid characters'),
    
    body('phone_number')
      .optional()
      .custom(isValidPhoneNumber)
      .withMessage('Please provide a valid phone number')
      .isLength({ max: 15 })
      .withMessage('Phone number must not exceed 15 characters')
  ],

  getById: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid customer ID')
  ],

  delete: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid customer ID')
  ],

  list: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    
    query('search')
      .optional()
      .isLength({ max: 100 })
      .withMessage('Search query must not exceed 100 characters'),
    
    query('city')
      .optional()
      .isLength({ max: 50 })
      .withMessage('City must not exceed 50 characters'),
    
    query('state')
      .optional()
      .isLength({ max: 50 })
      .withMessage('State must not exceed 50 characters'),
    
    query('sortBy')
      .optional()
      .isIn(['first_name', 'last_name', 'phone_number', 'created_at', 'updated_at'])
      .withMessage('Invalid sort field'),
    
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort order must be either "asc" or "desc"')
  ]
};

const addressValidationRules = {
  create: [
    body('customer_id')
      .isInt({ min: 1 })
      .withMessage('Valid customer ID is required'),
    
    body('address_details')
      .notEmpty()
      .withMessage('Address details are required')
      .isLength({ min: 10, max: 255 })
      .withMessage('Address details must be between 10 and 255 characters'),
    
    body('city')
      .notEmpty()
      .withMessage('City is required')
      .isLength({ min: 2, max: 50 })
      .withMessage('City must be between 2 and 50 characters'),
    
    body('state')
      .notEmpty()
      .withMessage('State is required')
      .isLength({ min: 2, max: 50 })
      .withMessage('State must be between 2 and 50 characters'),
    
    body('pin_code')
      .notEmpty()
      .withMessage('PIN code is required')
      .custom(isValidPinCode)
      .withMessage('PIN code must be 6 digits')
  ],

  update: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid address ID'),
    
    body('address_details')
      .optional()
      .isLength({ min: 10, max: 255 })
      .withMessage('Address details must be between 10 and 255 characters'),
    
    body('city')
      .optional()
      .isLength({ min: 2, max: 50 })
      .withMessage('City must be between 2 and 50 characters'),
    
    body('state')
      .optional()
      .isLength({ min: 2, max: 50 })
      .withMessage('State must be between 2 and 50 characters'),
    
    body('pin_code')
      .optional()
      .custom(isValidPinCode)
      .withMessage('PIN code must be 6 digits')
  ],

  getById: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid address ID')
  ],

  delete: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid address ID')
  ],

  getByCustomerId: [
    param('customerId')
      .isInt({ min: 1 })
      .withMessage('Invalid customer ID')
  ]
};

// Validation error formatter
const formatValidationErrors = (errors) => {
  return errors.array().map(error => ({
    field: error.path,
    message: error.msg,
    value: error.value
  }));
};

// Validation middleware
const validate = (validations) => {
  return async (req, res, next) => {
    // Run all validations
    for (let validation of validations) {
      const result = await validation.run(req);
      if (result.errors.length) break;
    }

    // Check for validation errors
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    // Format and return validation errors
    const formattedErrors = formatValidationErrors(errors);
    
    res.status(400).json({
      error: 'Validation failed',
      message: 'Please check your input data',
      details: formattedErrors
    });
  };
};

// Sanitization middleware
const sanitizeInput = (req, res, next) => {
  // Trim string fields
  if (req.body) {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
      }
    });
  }

  // Sanitize query parameters
  if (req.query) {
    Object.keys(req.query).forEach(key => {
      if (typeof req.query[key] === 'string') {
        req.query[key] = req.query[key].trim();
      }
    });
  }

  next();
};

// Export validation rules and middleware
module.exports = {
  customer: {
    create: [sanitizeInput, validate(customerValidationRules.create)],
    update: [sanitizeInput, validate(customerValidationRules.update)],
    getById: validate(customerValidationRules.getById),
    delete: validate(customerValidationRules.delete),
    list: [sanitizeInput, validate(customerValidationRules.list)]
  },
  address: {
    create: [sanitizeInput, validate(addressValidationRules.create)],
    update: [sanitizeInput, validate(addressValidationRules.update)],
    getById: validate(addressValidationRules.getById),
    delete: validate(addressValidationRules.delete),
    getByCustomerId: validate(addressValidationRules.getByCustomerId)
  },
  isValidPhoneNumber,
  isValidPinCode,
  isNameValid
};