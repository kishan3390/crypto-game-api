const express = require("express");
const { adminJoi ,verify, joi} = require("../../middleware");
const { admin } = require("../../controllers");

// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// ---------------------------------------
// Admin signup
// ---------------------------------------

router.post(
    "/signup",
    joi.validate(adminJoi.auth),
    admin.signup
);

// ---------------------------------------
// Admin signin
// ---------------------------------------

router.post(
    "/signin",
    joi.validate(adminJoi.auth),
    admin.signin
);

// ---------------------------------------
// Dashboard
// ---------------------------------------

router.get(
    "/dashboard",
    admin.dashboard
);

// ---------------------------------------
// Withdrawal transitions
// ---------------------------------------

router.get(
    "/withdrawal/request",
    admin.withdraw_all_trans
);

// ------------------------------------------
// Withdrawal status
// ------------------------------------------

router.put(
    "/withdrawal_status",
    admin.withdrawal_status
);


// ---------------------------------------
// Get all users
// ---------------------------------------

router.get(
    "/users",
    admin.users
);


// ---------------------------------------
// Get all deposites
// ---------------------------------------

router.get(
    "/deposites",
    admin.deposite_all_trans
);

// ----------------------
// Export router
// ----------------------
module.exports = router;
