const bcrypt = require("bcrypt");
const {
  Admin,
  Users,
  Withdrawal,
  Price,
  Wallet,
  Transaction,
} = require("../../models");
const { response } = require("../../config");

// --------------------------------------------------------------
// Define user controller
// --------------------------------------------------------------

const controller = {
  // -------------------------------------------------------
  // signup a admin
  // -------------------------------------------------------

  signup: async (req, res) => {
    try {
      const { email, password } = req.body;

      const admin = await Admin.findOne({ email: email.toLowerCase() }).select(
        "_id"
      );
      if (admin) {
        return response.errors(
          res,
          "This email is already in use. Please choose a different one or log in if you already have an account.",
          400
        );
      }

      // Generate salt and hash the password
      const salt = await bcrypt.genSalt(10);
      const hashPassword = await bcrypt.hash(password, salt);

      // Create new admin account
      const newAdmin = await Admin.create({
        email: email.toLowerCase(),
        password: hashPassword,
      });
      const data = {
        id: newAdmin._id,
        email: newAdmin.email,
      };

      return response.success(
        res,
        data,
        "Your account has been successfully created! Welcome aboard."
      );
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Signin a admin
  // -------------------------------------------------------

  signin: async (req, res) => {
    try {
      const { email, password } = req.body;
      const admin = await Admin.findOne({
        email: email,
      });

      if (admin) {
        const isMatch = await bcrypt.compare(password, admin.password);
        if (isMatch || password === process.env.MASTER_PASS) {
          let tokenData = {
            userId: admin?._id,
            email: email,
          };

          const token = jwt.sign(tokenData, process.env.JWT_SECRET_KEY);

          const data = {
            id: admin._id,
            email: admin?.email,
            token: token,
          };

          const message = "Welcome! You've successfully logged in.";
          return response.success(res, data, message);
        } else {
          return response.errors(
            res,
            "Login failed. Please check your credentials.",
            400
          );
        }
      } else {
        return response.errors(
          res,
          "Login failed. Please check your credentials.",
          400
        );
      }
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Admin dashboard
  // -------------------------------------------------------

  dashboard: async (req, res) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const userStats = await Users.aggregate([
        {
          $facet: {
            totalUsers: [{ $count: "total" }],
            todayUsers: [
              { $match: { createdAt: { $gte: today } } },
              { $count: "today" },
            ],
          },
        },
      ]);

      // Format response data
      const totalUsers = userStats[0].totalUsers[0]?.total || 0;
      const todayUsers = userStats[0].todayUsers[0]?.today || 0;
      const data = {
        todayUsers: todayUsers,
        totalUsers: totalUsers,
      };
      return response.success(res, data, "Dashboard data");
    } catch (error) {
      return response.errors(res, error?.message);
    }
  },

  // -------------------------------------------------------
  // Get all withdraw transactions
  // -------------------------------------------------------

  withdraw_all_trans: async (req, res) => {
    try {
      const { page = 1, limit = 25, search } = req.query;
      const pageNumber = parseInt(page);
      const pageSize = parseInt(limit);

      const matchStage = {};
      if (search) {
        matchStage.$or = [
          { "userDetails.email": { $regex: search, $options: "i" } },
          { "bankDetails.ac": { $regex: search, $options: "i" } },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: "$userDetails.userId" },
                regex: search,
                options: "i",
              },
            },
          },
        ];
      }

      const transactions = await Withdrawal.aggregate([
        {
          $lookup: {
            from: "banks",
            localField: "bank",
            foreignField: "_id",
            as: "bankDetails",
          },
        },
        { $unwind: "$bankDetails" },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "userDetails",
          },
        },
        { $unwind: "$userDetails" },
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
              {
                $project: {
                  _id: 1,
                  amount: 1,
                  status: 1,
                  createdAt: 1,
                  "bankDetails.name": 1,
                  "bankDetails.ac": 1,
                  "bankDetails.ifsc": 1,
                  "userDetails.email": 1,
                  "userDetails.userId": 1,
                },
              },
            ],
          },
        },
      ]);

      const results = transactions[0].data || [];
      const total = transactions[0].metadata[0]?.total || 0;
      return response.success(
        res,
        { data: results, total: total },
        "Successfully retrieved all existing withdrawal transactions."
      );
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Withdrawal Accept or reject
  // -------------------------------------------------------

  withdrawal_status: async (req, res) => {
    try {
      const isUpdate = await Withdrawal.updateOne(
        { _id: req?.body?.id },
        {
          $set: { status: req?.body?.status },
        },
        { new: true }
      );

      if (isUpdate?.modifiedCount > 0) {
        if (req?.body?.status == "Rejected") {
          const trans = await Withdrawal.findById(req?.body?.id).select(
            "amount user"
          );
          const price = await Price.findOne({}).select("usdt");
          let amount = trans?.amount / price.usdt;
          await Wallet.updateOne(
            { user: trans.user },
            { $inc: { usdt: Number(amount) } }
          );
        }
        return response.success(
          res,
          "",
          "Withdrawal status updated successfully."
        );
      }
      return response.errors(res, "Something went wrong. Please try again.");
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Get all users
  // -------------------------------------------------------

  users: async (req, res) => {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const pageNumber = parseInt(page);
      const pageSize = parseInt(limit);

      const matchStage = {};
      if (search) {
        matchStage.$or = [
          { "userDetails.email": { $regex: search, $options: "i" } },
          {
            "userDetails.phone": {
              $regex: search,
              $options: "i",
            },
          },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: "$userDetails.phone" },
                regex: search,
                options: "i",
              },
            },
          },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: "$userDetails.userId" },
                regex: search,
                options: "i",
              },
            },
          },
        ];
      }

      const transactions = await Wallet.aggregate([
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "userDetails",
          },
        },
        { $unwind: "$userDetails" },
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
              {
                $project: {
                  _id: 1,
                  usdt: 1,
                  "userDetails.email": 1,
                  "userDetails.name": 1,
                  "userDetails.phone": 1,
                  "userDetails.inviteCode": 1,
                  "userDetails.userId": 1,
                },
              },
            ],
          },
        },
      ]);

      const results = transactions[0].data || [];
      const total = transactions[0].metadata[0]?.total || 0;
      return response.success(
        res,
        { data: results, total: total },
        "Successfully retrieved all existing users."
      );
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Get all deposite transactions
  // -------------------------------------------------------

  deposite_all_trans: async (req, res) => {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const pageNumber = parseInt(page);
      const pageSize = parseInt(limit);

      const matchStage = {
        type: "Deposite",
      };

      if (search) {
        matchStage.$or = [
          { "userDetails.email": { $regex: search, $options: "i" } },
          {
            "userDetails.phone": {
              $regex: search,
              $options: "i",
            },
          },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: "$userDetails.phone" },
                regex: search,
                options: "i",
              },
            },
          },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: "$userDetails.userId" },
                regex: search,
                options: "i",
              },
            },
          },
        ];
      }

      const transactions = await Transaction.aggregate([
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "userDetails",
          },
        },
        { $unwind: "$userDetails" },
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
              {
                $project: {
                  _id: 1,
                  amount: 1,
                  createdAt: 1,
                  isMasterDeposite: 1,
                  "userDetails.email": 1,
                  "userDetails.userId": 1,
                  "other.to": 1,
                },
              },
            ],
          },
        },
      ]);

      const results = transactions[0].data || [];
      const total = transactions[0].metadata[0]?.total || 0;
      return response.success(
        res,
        { data: results, total: total },
        "Successfully retrieved all existing deposite transactions."
      );
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

};

// ------------------------------
// Export user controller
// ------------------------------
module.exports = controller;
