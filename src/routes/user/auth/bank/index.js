const { joi, verify, bankJoi } = require("../../../../middleware");
const express = require("express");
const { bankCtrl } = require('../../../../controllers');

// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// ---------------------------------------
// Add a new bank account
// ---------------------------------------

router.post(
    "/create",
    [joi.validate(bankJoi.create), verify],
    bankCtrl.create
);

// ---------------------------------------
// Get a new bank account
// ---------------------------------------

router.get(
    "/get/:bankId",
    [verify],
    bankCtrl.get
);

// ---------------------------------------
// Get a user all bank account
// ---------------------------------------

router.get(
    "/get",
    [verify],
    bankCtrl.getall
);

// ---------------------------------------
// Update a new bank account
// ---------------------------------------

router.put(
    "/update/:bankId",
    [joi.validate(bankJoi.update),verify],
    bankCtrl.update
);

// ---------------------------------------
// Delete a new bank account
// ---------------------------------------

router.delete(
    "/delete/:bankId",
    [verify],
    bankCtrl.delete
);

// ----------------------
// Export router
// ----------------------
module.exports = router;
