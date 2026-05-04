const { response } = require("../../../../config");
const { Bank } = require("../../../../models");
const { default: mongoose } = require("mongoose");

// --------------------------------------------------------------
// Define user controller
// --------------------------------------------------------------

const controller = {

  // -------------------------------------------------------
  // Add a bank account
  // -------------------------------------------------------

  create: async (req, res) => {
    try {
      const bank = await Bank.create({
        ...req?.body,
        user: req.user?.userId
      });
      const message = "Your bank account add successfully.";
      return response.success(res, bank, message);
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Get a bank account
  // -------------------------------------------------------

  get: async (req, res) => {
    try {
      const bank = await Bank.findOne({
        user: req?.user?.userId,
        _id: req.params.bankId,
      }).select("ifsc name ac");

      if (!bank) {
        return response.errors(
          res,
          "Something went wrong. Please try again later.",
          400
        );
      }
      return response.success(res, bank, "Success.");
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Get all user bank account
  // -------------------------------------------------------

  getall: async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      const pageNumber = parseInt(page);
      const pageSize = parseInt(limit);
      const matchStage = {
        user: new mongoose.Types.ObjectId(req?.user?.userId),
      };

      const banks = await Bank.aggregate([
        {
          $match: matchStage,
        },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            metadata: [
              { $count: "total" },
              { $addFields: { page: pageNumber, limit: pageSize } },
            ],
            data: [
              { $skip: (pageNumber - 1) * pageSize },
              { $limit: pageSize },
              { $project: { _id: 1, ifsc: 1, ac: 1, name: 1 } },
            ],
          },
        },
      ]);

      const results = banks[0].data || [];
      const total = banks[0].metadata[0]?.total || 0;
      return response.success(
        res,
        { data: results, total: total },
        "Successfully retrieved all existing bank accounts."
      );
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Get all bank account
  // -------------------------------------------------------

  all: async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      const pageNumber = parseInt(page);
      const pageSize = parseInt(limit);

      const banks = await Bank.aggregate([
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            metadata: [
              { $count: "total" },
              { $addFields: { page: pageNumber, limit: pageSize } },
            ],
            data: [
              { $skip: (pageNumber - 1) * pageSize },
              { $limit: pageSize },
              { $project: { _id: 1, ifsc: 1, ac: 1, name: 1 } },
            ],
          },
        },
      ]);

      const results = banks[0].data || [];
      const total = banks[0].metadata[0]?.total || 0;
      return response.success(
        res,
        { data: results, total: total },
        "Successfully retrieved all existing bank accounts."
      );
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Update a bank account
  // -------------------------------------------------------

  update : async (req, res) => {
    try {
      const isUpdate = await Bank.updateOne(
        {
          _id: req.params.bankId,
          user: req?.user?.userId,
        },
        {
          $set: req?.body,
        }
      );
  
      if (isUpdate.modifiedCount === 0) {
        return response.errors(res, "Something went wrong please try again.");
      }
      return response.success(res, "", "Bank account updated successfully.");
    } catch (error) {
      return response.errors(res,error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Delete a bank account
  // -------------------------------------------------------

  delete : async (req, res) => {
    try {
      const isDelete = await Bank.deleteOne(
        {
          _id: req.params.bankId,
          user: req?.user?.userId,
        });
  
      if (isDelete.deletedCount === 0) {
        return response.errors(res, "Something went wrong please try again.");
      }
      return response.success(res, "", "Bank account deleted successfully.");
    } catch (error) {
      return response.errors(res,error.message, 500);
    }
  },

};

// ------------------------------
// Export user bank account controller
// ------------------------------
module.exports = controller;
