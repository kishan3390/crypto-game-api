const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for user bank
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
            required: true,
        },
        ac: {
            type: String,
            trim: true,
            required: true,
        },
        name: {
            type: String,
            trim: true,
            required: true,
        },
        ifsc: {
            type: String,
            trim: true,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// ---------------------------------------------------------------
// Define user bank model
// ---------------------------------------------------------------
const Bank = mongoose.model('banks', schema);

// ----------------------------
// Export Bank Model
// ----------------------------
module.exports = Bank;
