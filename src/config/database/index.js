const mongoose = require("mongoose");

// -------------------------------------------------------
// Database connection
// -------------------------------------------------------

const database = async () => {
    try {
        const url = process.env.DATABASE_URL;
        await mongoose.connect(url);
        console.log("Database connected successfully");
    } catch (error) {
        console.log("Error connecting to database:", error.message );
    }
};

// ----------------------------
// Export database connection
// ----------------------------
module.exports = database;

