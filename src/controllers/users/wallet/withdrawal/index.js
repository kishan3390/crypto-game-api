const { response } = require("../../../../config");
const { Withdrawal, Wallet, Price } = require("../../../../models");
const { default: mongoose } = require("mongoose");
const bcrypt = require("bcrypt");

// --------------------------------------------------------------
// Define user withdrawal controller
// --------------------------------------------------------------

const controller = {
  // -------------------------------------------------------
  // Add a withdrawal request
  // -------------------------------------------------------

  create: async (req, res) => {
    const session = await Wallet.startSession(); // Start session for a transaction
    session.startTransaction();

    try {
      const { amount, password } = req?.body;

      // Validate the amount
      if (!amount || isNaN(amount) || amount <= 0) {
        return response.errors(res, "Invalid withdrawal amount.");
      }
      // Find user's wallet
      const wallet = await Wallet.findOne({ user: req?.user?.userId })
        .select("inr withdrawal_pass usdt")
        .session(session);
      const price = await Price.findOne({}).select("usdt");

      // Check if wallet exists and balance is sufficient
      if (!wallet || wallet?.usdt * price.usdt <= amount) {
        await session.abortTransaction();
        return response.errors(
          res,
          "Insufficient balance in your wallet. Please check your balance and try again."
        );
      }

      const isMatch = await bcrypt.compare(
        password,
        wallet?.withdrawal_pass || "test"
      );
      if (!isMatch) {
        return response.errors(res, "Invalid withdrawal password.");
      }
      let usdt = amount / price.usdt;
      // Deduct the amount from wallet
      await wallet.updateOne({ $inc: { usdt: -usdt } }).session(session);

      // Create a withdrawal record
      const bank = await Withdrawal.create(
        [{ ...req?.body, user: req?.user?.userId }],
        { session }
      );

      // Commit the transaction
      await session.commitTransaction();
      session.endSession();

      const message =
        "Your withdrawal request has been submitted successfully.";
      return response.success(res, bank, message);
    } catch (error) {
      // Abort transaction in case of any error
      await session.abortTransaction();
      session.endSession();
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Get all user withdrawal transactions
  // -------------------------------------------------------

  getall: async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      const pageNumber = parseInt(page);
      const pageSize = parseInt(limit);
      const matchStage = {
        user: new mongoose.Types.ObjectId(req?.user?.userId),
      };

      // Get today's date at midnight for filtering today's successful transactions
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const withdrawals = await Withdrawal.aggregate([
        {
          $match: matchStage,
        },
        { $sort: { createdAt: -1 } },
        {
          $lookup: {
            from: "banks",
            localField: "bank",
            foreignField: "_id",
            as: "bankInfo",
          },
        },
        {
          $unwind: "$bankInfo",
        },
        // Total amount of successful withdrawals
        {
          $group: {
            _id: null,
            totalAmount: {
              $sum: {
                $cond: [{ $eq: ["$status", "Success"] }, "$amount", 0],
              },
            },
            todayAmount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$status", "Success"] },
                      { $gte: ["$createdAt", today] },
                    ],
                  },
                  "$amount",
                  0,
                ],
              },
            },
            withdrawals: { $push: "$$ROOT" },
          },
        },
        {
          $unwind: "$withdrawals",
        },
        {
          $replaceRoot: {
            newRoot: { $mergeObjects: ["$withdrawals", "$$ROOT"] },
          },
        },
        { $project: { withdrawals: 0 } },
        {
          $facet: {
            metadata: [
              { $count: "total" },
              { $addFields: { page: pageNumber, limit: pageSize } },
            ],
            data: [
              // { $skip: (pageNumber - 1) * pageSize },
              // { $limit: pageSize },
              {
                $project: {
                  _id: 1,
                  status: 1,
                  amount: 1,
                  ac: "$bankInfo.ac",
                  name: "$bankInfo.name",
                  todayAmount: 1,
                  totalAmount: 1,
                },
              },
            ],
          },
        },
      ]);

      const results = withdrawals[0].data || [];
      const total = withdrawals[0].metadata[0]?.total || 0;
      const todayAmount = results.length > 0 ? results[0].todayAmount : 0;
      const totalAmount = results.length > 0 ? results[0].totalAmount : 0;

      return response.success(
        res,
        {
          data: results,
          total: total,
          todayAmount: todayAmount,
          totalAmount: totalAmount,
        },
        "Successfully retrieved all existing withdrawal transactions."
      );
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },


};

// ------------------------------
// Export withdrawal controller
// ------------------------------
module.exports = controller;
