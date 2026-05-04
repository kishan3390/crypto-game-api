const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for user refer expire
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
            required: true,
        },
        expire: {
            type: Date,
            required: true,
            default: function() {
                return new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); // 5 days
            },
        },
        createdAt: {
            type: Date,
            default: Date.now,
            expires: 60 * 60 * 24 * 5, // 5 days in seconds
        },
    }
);

// ---------------------------------------------------------------
// Define refer model
// ---------------------------------------------------------------
const Refer = mongoose.model('refers', schema);

// ----------------------------
// Export Refer Model
// ----------------------------
module.exports = Refer;
