const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for OTP
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        email: {
            type: String,
            trim: true,
            required: true,
        },
        otp: {
            type: Number,
            required: true,
        },
        createdAt : {
            type: Date,
            default: Date.now,
            expires : 300
        },
    }
);

// ---------------------------------------------------------------
// Define OTP model
// ---------------------------------------------------------------
const OTP = mongoose.model('otps', schema);

// ----------------------------
// Export OTP Model
// ----------------------------
module.exports = OTP;
