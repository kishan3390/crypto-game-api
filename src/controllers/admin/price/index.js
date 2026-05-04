const { response } = require("../../../config");
const { Price } = require("../../../models");

// --------------------------------------------------------------
// Define coin price controller
// --------------------------------------------------------------

const controller = {

  // -------------------------------------------------------
  // Add a coin price
  // -------------------------------------------------------

  create: async (req, res) => {
    try {
      await Price.create(req?.body);
      const message = "Your coin price add successfully.";
      return response.success(res, "", message);
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Get coin price
  // -------------------------------------------------------

  get: async (req, res) => {
    try {
      const price = await Price.findOne({}).select("usdt");

      if (!price) {
        return response.errors(
          res,
          "Something went wrong. Please try again later.",
          400
        );
      }
      return response.success(res, price, "Success.");
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Update price
  // -------------------------------------------------------

  update : async (req, res) => {
    try {
      const isUpdate = await Price.updateOne(
        {},
        {
          $set: req?.body,
        }
      );
  
      if (!isUpdate.modifiedCount) {
        return response.errors(res, "Something went wrong. Please try again.");
      }
      return response.success(res, "", "Coin price updated successfully.");
    } catch (error) {
      return response.errors(res,error.message, 500);
    }
  },

};

// ------------------------------
// Export coin price controller
// ------------------------------
module.exports = controller;
