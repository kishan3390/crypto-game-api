// ---------------------------------------------
// Imports and exports all middlewares
// ---------------------------------------------
const errorHandlers = require('./error');

// ------------------------------------------
// Joi for users imports and exports routes
// ------------------------------------------
const joi = require('./joi/main');
const userJoi = require('./joi/users/auth');
const otpJoi = require('./joi/users/otp');
const bankJoi = require('./joi/users/auth/bank');
const walletJoi = require('./joi/users/wallet');
const withdrawalJoi = require('./joi/users/wallet/withdrawal');
const adminJoi = require('./joi/admin');

// -------------------------------------------
// Joi validation
// -------------------------------------------
const verify = require('./jwt');

// Export all modules
module.exports = {
  errorHandlers,walletJoi,bankJoi,withdrawalJoi,
  joi,otpJoi,adminJoi,
  userJoi,
  verify,
};
