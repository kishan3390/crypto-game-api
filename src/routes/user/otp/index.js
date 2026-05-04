const { joi, otpJoi } = require("../../../middleware");
const express = require("express");
const { otpCtrl } = require('../../../controllers');

// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// ---------------------------------------
// Send otp to user email
// ---------------------------------------

router.post(
    "/create",
    joi.validate(otpJoi.send),
    otpCtrl.create
);


// ----------------------
// Export router
// ----------------------
module.exports = router;
