const Joi = require("joi");

// ---------------------------------------------------------
// User Joi validation schema
// ---------------------------------------------------------

const joi = {
  // -------------------------------------------------------
  // Signin user
  // -------------------------------------------------------

  signin: Joi.object({
    email: Joi.string().email().required().messages({
      "string.base": "Email should be a type of 'text'.",
      "string.empty": "Email cannot be empty. Please provide an email address.",
      "string.email": "Email must be a valid email address.",
      "any.required": "Email is required. Please provide an email address.",
    }),
    otp: Joi.number().required().messages({
      "number.base": "OTP should be a number.",
      "number.empty": "OTP cannot be empty. Please provide the OTP.",
      "any.required": "OTP is required. Please provide the OTP.",
    }),
    referCode: Joi.string().optional().allow("").messages({
      "string.base": "Referral code should be a string.",
      "string.empty":
        "Referral code cannot be empty. Please provide the referral code.",
      "any.required":
        "Referral code is required. Please provide the referral code.",
    }),
  }),

  // -------------------------------------------------------
  // submit refer code
  // -------------------------------------------------------

  refer: Joi.object({
    referCode: Joi.string().required().messages({
      "string.base": "Referral code should be a string.",
      "string.empty":
        "Referral code cannot be empty. Please provide the referral code.",
      "any.required":
        "Referral code is required. Please provide the referral code.",
    }),
  }),

  // -------------------------------------------------------
  // Update user profile
  // -------------------------------------------------------

  update: Joi.object({
    telegram: Joi.string().allow("").optional().messages({
      "string.base": "Telegram handle should be a type of 'text'.",
      "string.empty":  "Telegram handle cannot be empty. Please provide a telegram handle.",
      "string.email": "Telegram handle must be a valid format.",
      "any.required": "Telegram handle is required. Please provide a telegram handle.",
    }),
    name: Joi.string().allow("").optional().messages({
      "string.base": "Name should be a type of 'text'.",
      "string.empty": "Name cannot be empty. Please provide a Name.",
      "string.email": "Name must be a valid format.",
      "any.required": "Name is required. Please provide a Name.",
    }),
    phone: Joi.number().allow("").optional().messages({
      "string.base": "Phone should be a type of 'text'.",
      "string.empty": "Phone cannot be empty. Please provide a Phone.",
      "string.email": "Phone must be a valid format.",
      "any.required": "Phone is required. Please provide a Phone.",
    }),
  }),

};

// -------------------------
// Export users joi
// -------------------------
module.exports = joi;
