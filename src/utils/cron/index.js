const { default: mongoose } = require("mongoose");
const { Wallet, Transaction, Users } = require("../../models");
const tronscan = require("../tronscan");
const cron = require("node-cron");

// ----------------------------------------------------------------
// Update deposite transactions
// ----------------------------------------------------------------

const transactionCron = async () => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallets = await Wallet.find({}).select("address.base58 user");

    for (const wallet of wallets) {
      const address = wallet.address.base58;
      // console.log(address,'address');
      const transactions = await tronscan.transactions(address);
      // console.log(transactions, 'transactions');

      for (const transaction of transactions) {
        const existTransaction = await Transaction.findOne({
          tsHash: transaction?.hash,
        }).select("_id");
        // console.log(existTransaction, "Transaction");
        if (!existTransaction) {
          await Transaction.create(
            [
              {
                tsHash: transaction?.hash,
                amount: transaction?.amount,
                type: "Deposite",
                user: wallet?.user,
                other: transaction,
              },
            ],
            { session }
          );

          await Wallet.updateOne(
            { _id: wallet._id },
            { $inc: { usdt: Number(transaction?.amount) } },
            { session }
          );

          // Give refer amount
          if (Math.floor(transaction?.amount) >= 1000) {
            const steps = Math.floor((transaction?.amount - 1000) / 1000);
            const referAmount = 4 + steps * 4;

            // me
            const me = await Users.findById(wallet?.user).select("referCode");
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
                    user2: new mongoose.Types.ObjectId(wallet?.user),
                    user: new mongoose.Types.ObjectId(referUser?._id),
                    amount: referAmount,
                    type: "Refer",
                  },
                ],
                { session }
              );
            }
          }
        }
      }
    }

    await session.commitTransaction();
    console.log("Transaction committed successfully");
  } catch (error) {
    await session.abortTransaction();
    console.error("Transaction aborted due to error:", error);
  } finally {
    session.endSession();
  }
};

// -----------------------------------------------
// Run cron at 12 AM every day
// -----------------------------------------------
cron.schedule("0 0 * * *", () => {
  transactionCron();
});

// -----------------------------------------------------------------
// Update refer balance into main balance aftr 30 days
// -----------------------------------------------------------------

const transferReferToMainBalance = async () => {
  const session = await Transaction.startSession();
  session.startTransaction();

  try {
    const today = new Date();
    today.setDate(today.getDate() - 30);

    const transactions = await Transaction.find({
      type: "Refer",
      isTransfered: false,
      createdAt: { $lte: today },
    }).session(session);

    for (const transaction of transactions) {
      // Update refer balance into main balance
      await Wallet.updateOne(
        { user: transaction.user },
        {
          $inc: {
            usdt: transaction.amount,
            referUsdt: -transaction.amount,
          },
        },
        { session }
      );

      // Update transaction to mark as transferred
      await transaction.updateOne({ $set: { isTransfered: true } }, { session });
    }

    // Commit the transaction
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    console.error("Error transferring refer balance:", error);
  } finally {
    session.endSession();
  }
};

// -----------------------------------------------
// Run cron at 2 AM every day
// -----------------------------------------------

cron.schedule("0 2 * * *", () => {
  transferReferToMainBalance();
});


