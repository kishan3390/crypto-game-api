const Joi = require("joi");

// ---------------------------------------------------------
// User Wallet withdrawal Joi validation schema
// ---------------------------------------------------------

const joi = {

  // -------------------------------------------------------
  // Request for withdrawal
  // -------------------------------------------------------

  create: Joi.object({
    bank: Joi.string().required().messages({
        'string.base': "Bank should be a type of 'text'.",
        'string.empty': "Bank cannot be empty. Please provide a Bank.",
        'any.required': "Bank is required. Please provide a Bank.",
    }),
    password: Joi.string().required().messages({
        'string.base': "Password should be a type of 'text'.",
        'string.empty': "Password cannot be empty. Please provide a password.",
        'any.required': "Password is required. Please provide a password.",
    }),
    amount: Joi.number().required().messages({
        'number.base': "Amount should be a number.",
        'number.empty': "Amount cannot be empty. Please provide the Amount.",
        'any.required': "Amount is required. Please provide the Amount.",
    }),
  }),

};

// -------------------------
// Export User withdrawal joi
// -------------------------
module.exports = joi;
