const mongoose = require("mongoose");

// -------------------------------------------------------
// Define schema for coin price
// -------------------------------------------------------

const schema = new mongoose.Schema(
    {
        usdt: {
            type: Number,
            
        }
    }
);

// ---------------------------------------------------------------
// Define and export coin price model
// ---------------------------------------------------------------
const Price = mongoose.model('prices', schema);

// ----------------------------
// Export Price Model
// ----------------------------
module.exports = Price;
