const express = require("express");
const {joi, walletJoi, verify } = require("../../../middleware");
const { walletCtrl } = require("../../../controllers");

// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// ---------------------------------------
// Set withdrawal password
// ---------------------------------------

router.post(
    "/password",
    [
        verify,
        joi.validate(walletJoi.password)
    ],
    walletCtrl.password
);

// ---------------------------------------
// Deposite address
// ---------------------------------------

router.get(
    "/address",
    verify,
    walletCtrl.deposite_address
);

// ---------------------------------------
// Deposite
// ---------------------------------------

router.get(
    "/deposite",
    verify,
    walletCtrl.deposite
);

// ----------------------
// Export router
// ----------------------
module.exports = router;
