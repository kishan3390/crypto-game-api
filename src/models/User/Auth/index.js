const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for user document
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        email: {
            type: String,
            trim: true,
            required: true,
        },
        name: {
            type: String,
            trim: true,
        },
        userId: {
            type: String,
        },
        cCode: {
            type: Number,
            default : 91,
        },
        phone: {
            type: Number,
        },
        telegram: {
            type: String,
            trim: true,
        },
        referCode: {
            type: String,
            trim: true,
        },
        inviteCode: {
            type: String,
            trim: true,
        },
        team: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
        }],
        isDeleted: {
            type: Boolean,
            default: false
        },
    },
    {
        timestamps: true,
    }
);

// ---------------------------------------------------------------
// Define and export user model
// ---------------------------------------------------------------
const Users = mongoose.model('users', schema);

// ----------------------------
// Export Users Model
// ----------------------------
module.exports = Users;
