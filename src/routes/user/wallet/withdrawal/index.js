const express = require("express");
const { withdrawalCtrl } = require("../../../../controllers");
const {joi,verify, withdrawalJoi } = require("../../../../middleware");

// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// ---------------------------------------
// Add a request for withdrawal
// ---------------------------------------

router.post(
    "/create",
    [
        verify,
        joi.validate(withdrawalJoi.create)
    ],
    withdrawalCtrl.create
);

// ---------------------------------------
// Get a user withdrawal transaction
// ---------------------------------------

router.get(
    "/get",
    [
        verify,
        // joi.validate(withdrawalJoi.create)
    ],
    withdrawalCtrl.getall
);


// ----------------------
// Export router
// ----------------------
module.exports = router;
