const Joi = require("joi");

// ---------------------------------------------------------
// User Wallet Joi validation schema
// ---------------------------------------------------------

const joi = {

  // -------------------------------------------------------
  // Set withdrawal password
  // -------------------------------------------------------

  password: Joi.object({
    password: Joi.string().required().messages({
        'string.base': "Password should be a type of 'text'.",
        'string.empty': "Password cannot be empty. Please provide a password.",
        'any.required': "Password is required. Please provide a password.",
    }),
    otp: Joi.number().required().messages({
        'number.base': "OTP should be a number.",
        'number.empty': "OTP cannot be empty. Please provide the OTP.",
        'any.required': "OTP is required. Please provide the OTP.",
    }),
  }),

};

// -------------------------
// Export User Wallet joi
// -------------------------
module.exports = joi;
