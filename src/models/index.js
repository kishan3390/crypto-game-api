
// ---------------------------------------------------------------
// Imports and exports all collections for users
// ---------------------------------------------------------------

const Users = require('./User/Auth');
const OTP = require('./User/OTP');
const Wallet = require('./User/Wallet');
const Withdrawal = require('./User/Wallet/Withdrawal');
const Transaction = require('./User/Transaction');
const Refer = require('./User/Auth/Refer');
const Bank = require('./User/Auth/Bank');
const Admin = require('./Admin');
const Price = require('./Admin/Price');

// -------------------------
// Export all modules
// -------------------------
module.exports = {
  Users,Wallet,Refer,Transaction,Bank,Withdrawal,
  OTP,Admin,Price
};
