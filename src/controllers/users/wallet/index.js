const { OTP, Wallet, Transaction, Users } = require("../../../models");
const response = require("../../../config/response");
const bcrypt = require("bcrypt");
const { tronscan } = require("../../../utils");
const { default: mongoose } = require("mongoose");
const { TronWeb } = require("tronweb");

// --------------------------------------------------------------
// Define user wallet controller
// --------------------------------------------------------------

const controller = {
  // -------------------------------------------------------
  // Set withdrawal password
  // -------------------------------------------------------

  password: async (req, res) => {
    try {
      const { password, otp } = req.body;

      // Verify Otp
      const isMatch = await OTP.findOne({ email: req?.user?.email, otp: otp });
      if (!isMatch) {
        return response.errors(res, "Invalid OTP", 400);
      }

      // Generate salt and hash the password
      const salt = await bcrypt.genSalt(10);
      const hashPassword = await bcrypt.hash(password, salt);

      const user = await Wallet.updateOne(
        { user: req?.user?.userId },
        {
          $set: {
            withdrawal_pass: hashPassword,
          },
        }
      );

      if (user?.modifiedCount) {
        const message = "Withdrawal passwrod set successfully.";
        return response.success(res, "", message);
      } else {
        const message = "Something went wrong. Please try again.";
        return response.errors(res, message, 400);
      }
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Deposite address
  // -------------------------------------------------------

  deposite_address: async (req, res) => {
    try {
      const address = await Wallet.findOne({ user: req?.user?.userId }).select(
        "address.base58"
      );
      if (address) {
        const message = "Deposite address.";
        return response.success(res, address, message);
      } else {
        const message = "Something went wrong. Please try again.";
        return response.errors(res, message, 400);
      }
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

  // -------------------------------------------------------
  // Deposite
  // -------------------------------------------------------

  deposite: async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const wallet = await Wallet.findOne({ user: req?.user?.userId }).select(
        "_id address.base58 privateKey"
      );

      if (wallet) {
        const transactions = await tronscan.userTransactions(
          wallet?.address?.base58
        );
        // console.log(transactions, "wallet transaction");
        // Process each transaction
        for (const transaction of transactions) {
          const existTransaction = await Transaction.findOne({
            tsHash: transaction?.transaction_id,
          }).select("_id");

          if (!existTransaction) {
            const [newTrans] = await Transaction.create(
              [
                {
                  user: new mongoose.Types.ObjectId(req?.user?.userId),
                  tsHash: transaction?.transaction_id,
                  amount: transaction?.value / 10 ** 6,
                  other: transaction,
                  type: "Deposite",
                },
              ],
              { session }
            );

            // Update user wallet usdt balance
            await Wallet.updateOne(
              { _id: wallet._id },
              { $inc: { usdt: Number(transaction?.value / 10 ** 6) } },
              { session }
            );

            // Give refer amount
            if (Math.floor(transaction?.value / 10 ** 6) >= 1000) {
              const steps = Math.floor(
                (transaction?.value / 10 ** 6 - 1000) / 1000
              );
              const referAmount = 4 + steps * 4;

              // me
              const me = await Users.findById(req?.user?.userId).select(
                "referCode"
              );
              // Referal user
              const referUser = await Users.findOne({
                inviteCode: me?.referCode,
              });
              if (referUser) {
                // Give USDT as referral bonus to the user
                await Wallet.updateOne(
                  { user: referUser._id },
                  { $inc: { referUsdt: referAmount } },
                  { session }
                );

                // Create a referral transaction
                await Transaction.create(
                  [
                    {
                      user2: new mongoose.Types.ObjectId(req?.user?.userId),
                      user: new mongoose.Types.ObjectId(referUser?._id),
                      amount: referAmount,
                      type: "Refer",
                    },
                  ],
                  { session }
                );
              }
            }

            // Initialize the tronweb instance
            const tronWebTrx = new TronWeb({
              fullHost: "https://api.trongrid.io",
              headers: { "TRON-PRO-API-KEY": process.env.TRON_PRO_API_KEY },
              privateKey: process.env.MASTER_PPK,
            });

            const tronWeb = new TronWeb({
              fullHost: "https://api.trongrid.io",
              headers: { "TRON-PRO-API-KEY": process.env.TRON_PRO_API_KEY },
              privateKey: wallet?.privateKey,
            });

            // Transfer trx to admin address
            const isTransferTRX = await tronscan.transferTRX(
              tronWebTrx,
              process.env.MASTER_TRON,
              wallet?.address?.base58,
              Number(32 * 10 ** 6)
            );
            console.log("istrz", isTransferTRX);
            if (isTransferTRX) {
              // Transfer usdt to admin address
              setTimeout(async () => {
                var isTransferUSDT = await tronscan.transferUSDT(
                  tronWeb,
                  wallet?.address?.base58,
                  process.env.MASTER_USDT,
                  Number(transaction?.value)
                );

                //   // If usdt is successfully transferred then update master transfer fields
                console.log("transferusdt", isTransferUSDT);
                if (isTransferUSDT) {
                  console.log("transferusdt conf");
                  setTimeout(async () => {
                    const confirmedTx = await tronWeb.trx.getTransactionInfo(
                      isTransferUSDT
                    );
                    console.log(
                      "transferusdt conf tx",
                      confirmedTx,
                      isTransferUSDT
                    );
                    if (
                      confirmedTx.receipt &&
                      confirmedTx.receipt.result === "SUCCESS"
                    ) {
                      await Transaction.findByIdAndUpdate(
                        newTrans?._id,
                        {
                          $set: {
                            isMasterDeposite: true,
                          },
                        },
                        { session }
                      );
                    }
                  }, 20000);
                }
              }, 10000);
            }
          }
        }


        await session.commitTransaction();
        session.endSession();

        const message = "Deposit successfully.";
        return response.success(res, "", message);
      } else {
        const message = "Something went wrong. Please try again.";
        await session.abortTransaction();
        session.endSession();
        return response.errors(res, message, 400);
      }
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      return response.errors(res, error.message, 500);
    }
  },
};

// ------------------------------
// Export user wallet controller
// ------------------------------
module.exports = controller;
