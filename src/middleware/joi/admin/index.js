const Joi = require('joi');

// ---------------------------------------------------------
// Admin Joi validation schema
// ---------------------------------------------------------

const joi = {

  // -------------------------------------------------------
  // Signup and signin admin
  // -------------------------------------------------------

  auth: Joi.object({
    email: Joi.string().email().required().messages({
      'string.base': "Email should be a type of 'text'.",
      'string.empty': "Email cannot be empty. Please provide an email address.",
      'string.email': "Email must be a valid email address.",
      'any.required': "Email is required. Please provide an email address.",
    }),
    password: Joi.string().trim().min(4).max(40).required().messages({
      'string.base': "Password should be a type of 'text'.",
      'string.empty': "Password cannot be empty.",
      'string.min': "Password must be at least 4 characters long.",
      'string.max': "Password must be at most 40 characters long.",
      'any.required': "Password is required.",
    }),
  }),

  // -------------------------------------------------------
  // Withdrawal status
  // -------------------------------------------------------

  withdrawalStatus: Joi.object({
    status: Joi.string().trim().required().messages({
      'string.base': "Status should be a type of 'text'.",
      'string.empty': "Status cannot be empty.",
      'any.required': "Status is required.",
    }),
  }),

};

// -------------------------
// Export admin joi
// -------------------------
module.exports = joi;
