const express = require("express");
const { priceCtrl } = require("../../../controllers");


// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// ---------------------------------------
// create
// ---------------------------------------

router.post(
    "/create",
    priceCtrl.create
);

// ---------------------------------------
// Update
// ---------------------------------------

router.post(
    "/update",
    priceCtrl.update
);

// ---------------------------------------
// get
// ---------------------------------------

router.get(
    "/get",
    priceCtrl.get
);


// ----------------------
// Export router
// ----------------------
module.exports = router;


