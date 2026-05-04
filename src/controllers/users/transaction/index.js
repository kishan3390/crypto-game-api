const { Transaction } = require("../../../models");
const response = require("../../../config/response");

// --------------------------------------------------------------
// Define transactions controller
// --------------------------------------------------------------

const controller = {

  // -------------------------------------------------------
  // Transactions
  // -------------------------------------------------------

  get: async (req, res) => {
    try {
      const query = {
        user: req.user.userId,
        type : 'Deposite'
      };
      const transactions = await Transaction.find(query).select('amount createdAt');
      return response.success(res, transactions, "User transactions.");
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Transactions create
  // -------------------------------------------------------

  create: async (req, res) => {
    try {
      const query = {
        ...req.body,
        user: req.user.userId,
      };
      const transactions = await Transaction.create(query);
      return response.success(res, transactions, "User transaction created.");
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

};

// ------------------------------
// Export otp controller
// ------------------------------

module.exports = controller;
