const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for user wallet
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
            required: true,
        },
        address: {
            base58 : String,
            hex : String
        },
        publicKey: {
            type: String,
            trim: true,
            required: true,
        },
        privateKey: {
            type: String,
            trim: true,
            required: true,
        },
        usdt: {
            type: Number,
            default: 0,
        },
        referUsdt: {
            type: Number,
            default: 0,
        },
        inr: {
            type: Number,
            default: 0,
        },
        withdrawal_pass: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

// ---------------------------------------------------------------
// Define user wallet model
// ---------------------------------------------------------------
const Wallet = mongoose.model('wallets', schema);

// ----------------------------
// Export Wallet Model
// ----------------------------
module.exports = Wallet;
