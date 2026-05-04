const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for user wallet withdrawal
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
            required: true,
        },
        bank: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'banks',
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            default: 0,
        },
        status: {
            type: String,
            trim: true,
            default: "Pending",
            enum : [ "Pending", "Success", "Rejected" ],
        },
    },
    {
        timestamps: true,
    }
);

// ---------------------------------------------------------------
// Define user wallet waithdrawal model
// ---------------------------------------------------------------
const Withdrawal = mongoose.model('withdrawals', schema);

// ----------------------------
// Export Withdrawal Model
// ----------------------------
module.exports = Withdrawal;
