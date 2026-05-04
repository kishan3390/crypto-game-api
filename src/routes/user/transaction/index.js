const { joi, otpJoi, verify } = require("../../../middleware");
const express = require("express");
const { transactionCtrl } = require('../../../controllers');

// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// ---------------------------------------
// Get translations
// ---------------------------------------

router.get(
    "/get",
    verify,
    transactionCtrl.get
);

// ---------------------------------------
// Create translation
// ---------------------------------------

router.post(
    "/create",
    verify,
    transactionCtrl.create
);


// ----------------------
// Export router
// ----------------------
module.exports = router;
