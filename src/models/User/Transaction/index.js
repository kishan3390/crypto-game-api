const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for transactions
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
            required: true,
        },
        user2: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
        },
        amount: {
            type: Number,
            default: 0,
        },
        tsHash: {
            type: String,
            trim: true,
        },
        isMasterDeposite: {
            type: Boolean,
            default: false,
        },
        isTransfered: {
            type: Boolean,
            default: false,
        },
        type: {
            type: String,
            trim: true,
            enum : [ 'Deposite', 'Withdrawal', 'Refer' ],
        },
        other: {},
    },
    {
        timestamps: true,
    }
);

// ---------------------------------------------------------------
// Define transactions model
// ---------------------------------------------------------------
const Transactions = mongoose.model('transactions', schema);

// ----------------------------
// Export Transactions Model
// ----------------------------
module.exports = Transactions;
