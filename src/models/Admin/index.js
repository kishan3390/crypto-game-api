const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for admin document
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        email: {
            type: String,
            trim: true,
            required: true,
        },
        password: {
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
// Define and export admin model
// ---------------------------------------------------------------
const Admin = mongoose.model('admins', schema);

// ----------------------------
// Export Admin Model
// ----------------------------
module.exports = Admin;
