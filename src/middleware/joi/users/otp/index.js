const Joi = require("joi");

// ---------------------------------------------------------
// OTP Joi validation schema
// ---------------------------------------------------------

const joi = {

  // -------------------------------------------------------
  // Send otp to user email
  // -------------------------------------------------------

  send: Joi.object({
    email: Joi.string().email().required().messages({
      'string.base': "Email should be a type of 'text'.",
      'string.empty': "Email cannot be empty. Please provide an email address.",
      'string.email': "Email must be a valid email address.",
      'any.required': "Email is required. Please provide an email address.",
    }),
  }),

};

// -------------------------
// Export otp joi
// -------------------------
module.exports = joi;
