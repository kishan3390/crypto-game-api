// ---------------------------------------------
// Imports and exports all controllers
// ---------------------------------------------
const auth = require('./users/auth');
const bankCtrl = require('./users/auth/bank');
const otpCtrl = require('./users/otp');
const walletCtrl = require('./users/wallet');
const withdrawalCtrl = require('./users/wallet/withdrawal');
const transactionCtrl = require('./users/transaction');
const admin = require('./admin');
const priceCtrl = require('./admin/price');


// Export all modules
module.exports = {bankCtrl,withdrawalCtrl,priceCtrl,
  auth,otpCtrl,walletCtrl,transactionCtrl,admin,
};

