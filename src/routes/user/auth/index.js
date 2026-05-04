const { auth } = require("../../../controllers");
const { joi,userJoi, verify } = require("../../../middleware");
const express = require("express");

// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// ---------------------------------------
// Sign in user
// ---------------------------------------

router.post(
    "/signin",
    joi.validate(userJoi.signin),
    auth.signin
);

// ---------------------------------------
// Submit a refer code
// ---------------------------------------

router.put(
    "/refer",
    [verify,joi.validate(userJoi.refer)],
    auth.refer
);

// ---------------------------------------
// User profile
// ---------------------------------------

router.get(
    "/profile",
    verify,
    auth.profile,
);

// ---------------------------------------
// User Dashborad
// ---------------------------------------

router.get(
    "/dashboard",
    verify,
    auth.dashboard,
);

// ---------------------------------------
// User Team
// ---------------------------------------

router.get(
    "/team",
    verify,
    auth.team,
);

// ---------------------------------------
// Update user profile
// ---------------------------------------

router.put(
    "/update",
    [joi.validate(userJoi.update),verify],
    auth.update
);

// ----------------------
// Export router
// ----------------------
module.exports = router;
