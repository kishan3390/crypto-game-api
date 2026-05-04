const Joi = require("joi");

// ---------------------------------------------------------
// User bank Joi validation schema
// ---------------------------------------------------------

const joi = {

  // -------------------------------------------------------
  // Add a new bank user account
  // -------------------------------------------------------

  create : Joi.object({
    ac: Joi.string().required().messages({
      "any.required": "Account number is required. Please provide the account number.",
    }),
    name: Joi.string().required().messages({
      "string.base": "Name should be a string.",
      "string.empty": "Name cannot be empty. Please provide the name.",
      "any.required": "Name is required. Please provide the name.",
    }),
    ifsc: Joi.string().required().messages({
      "string.base": "IFSC code should be a string.",
      "string.empty": "IFSC code cannot be empty. Please provide the IFSC code.",
      "any.required": "IFSC code is required. Please provide the IFSC code.",
    }),
  }),

  // -------------------------------------------------------
  // Update a new bank user account
  // -------------------------------------------------------

  update : Joi.object({
    ac: Joi.string().optional().allow("").messages({
      "string.empty": "Account number cannot be empty. Please provide the account number.",
      "any.required": "Account number is required. Please provide the account number.",
    }),
    name: Joi.string().optional().allow("").messages({
      "string.base": "Name should be a string.",
      "string.empty": "Name cannot be empty. Please provide the name.",
      "any.required": "Name is required. Please provide the name.",
    }),
    ifsc: Joi.string().optional().allow("").messages({
      "string.base": "IFSC code should be a string.",
      "string.empty": "IFSC code cannot be empty. Please provide the IFSC code.",
      "any.required": "IFSC code is required. Please provide the IFSC code.",
    }),
  }),

};

// --------------------------------
// Export users bank account joi
// --------------------------------
module.exports = joi;
