const jwt = require("jsonwebtoken");
const { Users, OTP, Wallet, Refer, Transaction } = require("../../../models");
const response = require("../../../config/response");
const { TronWeb } = require("tronweb");
const { coin } = require("../../../config");
const { default: mongoose } = require("mongoose");
const { Price } = require("../../../models");

// --------------------------------------------------------------
// Define user controller
// --------------------------------------------------------------

const controller = {
  // -------------------------------------------------------
  // Signin a user
  // -------------------------------------------------------

  signin: async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const { email, referCode, otp } = req.body;

      const isMatch = await OTP.findOne({ email: email, otp: otp });
      if (
        !isMatch 
      ) {
        return response.errors(res, "Invalid OTP", 400);
      }

      // Check if the user already exists
      const user = await Users.findOne({
        email: email,
        isDeleted: false,
      }).select("_id");

      if (user) {
        let tokenData = {
          userId: user?._id,
          email: email,
        };

        const token = jwt.sign(tokenData, process.env.JWT_SECRET_KEY);

        const data = {
          id: user._id,
          email: email,
          token: token,
        };

        const message = "Welcome! You've successfully logged in.";
        await session.commitTransaction(); // Commit transaction if user exists
        session.endSession();
        return response.success(res, data, message);
      } else {
        const count = await Users.countDocuments();
        // Create a new user
        const [newUser] = await Users.create(
          [
            {
              email: email,
              referCode: referCode,
              userId: `r${count}`,
              inviteCode: Math.floor(100000000 + Math.random() * 900000000),
            },
          ],
          { session }
        );

        const account = await TronWeb.createAccount();

        // Create a wallet for the user
        await Wallet.create(
          [
            {
              user: newUser._id,
              address: account.address,
              publicKey: account.publicKey,
              privateKey: account.privateKey,
            },
          ],
          { session }
        );
        // Update the referral team if a referral code was provided
        if (referCode) {
          const referUser = await Users.findOne({
            inviteCode: referCode,
            isDeleted: false,
          }).select("_id");

          if (referUser) {
            await Users.findByIdAndUpdate(
              referUser?._id,
              { $push: { team: newUser._id } },
              { session, new: true }
            );
          }
        } else {
          await Refer.create([{ user: newUser._id }], { session });
        }

        // Generate JWT token
        let tokenData = {
          userId: newUser?._id,
          email: email,
        };

        const token = jwt.sign(tokenData, process.env.JWT_SECRET_KEY);

        const data = {
          id: newUser._id,
          email: email,
          token: token,
        };

        const message = "Welcome! You've successfully logged in.";

        await session.commitTransaction();
        session.endSession();
        return response.success(res, data, message);
      }
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Submit a refer code
  // -------------------------------------------------------

  refer: async (req, res) => {
    try {
      const { referCode } = req.body;

      // Verify
      const isMatch = await Refer.findOne({ user: req?.user?.userId }).select(
        "_id"
      );

      if (!isMatch) {
        return response.errors(
          res,
          "The referral code entry period has passed. Unfortunately, you can’t submit a code now.",
          400
        );
      }

      const referUser = await Users.findOne({
        inviteCode: referCode,
        isDeleted: false,
      }).select("_id");
      if (referUser) {
        await Users.findByIdAndUpdate(
          referUser?._id,
          {
            $push: {
              team: req?.user?.userId,
            },
          },
          { new: true }
        );
        await isMatch.deleteOne();
        return response.success(res, "", "Success.");
      } else {
        return response.errors(res, "Invalid referral code", 400);
      }
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // User Profile
  // -------------------------------------------------------

  profile: async (req, res) => {
    try {
      const profile = await Wallet.findOne({ user: req?.user?.userId })
        .populate({
          path: "user",
          select:
            "userId email profile referCode cCode phone name inviteCode telegram",
        })
        .select("usdt inr")
        .lean();
      const price = await Price.findOne({}).select("usdt");

      const isExist = await Refer.findOne({ user: req?.user?.userId }).select(
        "_id"
      );
      if (isExist) {
        profile.isShowReferCode = true;
      } else {
        profile.isShowReferCode = false;
      }

      profile.inr = profile.usdt * price.usdt;
      const message = "User profile.";
      return response.success(res, profile, message);
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // User dashboard
  // -------------------------------------------------------

  dashboard: async (req, res) => {
    try {
      const userId = req?.user?.userId;

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const transactions = await Transaction.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(userId),
            type: "Refer",
          },
        },
        {
          $group: {
            _id: null,
            totalTeamProfit: { $sum: "$amount" },
            totalTodayProfit: {
              $sum: {
                $cond: [{ $gte: ["$createdAt", todayStart] }, "$amount", 0],
              },
            },
          },
        },
      ]);

      const todayTeamProfit = transactions[0]?.totalTodayProfit || 0;
      const teamTotalProfit = transactions[0]?.totalTeamProfit || 0;

      const profile = await Wallet.findOne({ user: userId })
        .populate({
          path: "user",
          select: "userId profile inviteCode telegram",
        })
        .select("usdt inr");
      const price = await Price.findOne({}).select("usdt");

      // Prepare the data response
      const data = {
        profile: profile?.user?.profile || "",
        usdt: profile?.usdt,
        inr: profile?.usdt * price?.usdt,
        teamTodayProfit: todayTeamProfit,
        teamTotalProfit: teamTotalProfit,
        totalPrice: price.usdt,
        totalTransaction: 0,
        coin: coin,
      };

      const message = "Dashboard data retrieved successfully.";
      return response.success(res, data, message);
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Update Profile
  // -------------------------------------------------------

  update: async (req, res) => {
    try {
      const isUpdate = await Users.updateOne(
        { _id: req?.user?.userId },
        {
          $set: req.body,
        }
      );

      if (isUpdate?.modifiedCount > 0) {
        const message = "Profile updated.";
        return response.success(res, "", message);
      } else {
        return response.errors(res, "Something went wrong. Please try again.");
      }
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // user team
  // -------------------------------------------------------

  team: async (req, res) => {
    try {
      const team = await Users.findById(req?.user?.userId).populate({
        path: "team",
        select: "userId email",
      });
      return response.success(res, team, "User team.");
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },
};

// ------------------------------
// Export user controller
// ------------------------------
module.exports = controller;
