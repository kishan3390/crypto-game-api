// ------------------------------------------------------
// Routes for users
// ------------------------------------------------------

const express = require("express");
const auth = require('./user/auth');
const price = require('./admin/price');
const admin = require('./admin');
const bank = require('./user/auth/bank');
const otp = require('./user/otp');
const wallet = require('./user/wallet');
const withdrawal = require('./user/wallet/withdrawal');
const transaction = require('./user/transaction');

// --------------------------------------
// Define the router
// --------------------------------------

const router = express.Router();

// =======================================
// Users routes
// =======================================

// ---------------------------
// Auth routes
// ---------------------------
router.use('/auth', auth);

// ---------------------------
// OTP routes
// ---------------------------
router.use('/otp', otp);

// -------------------------------
// User wallet routes
// -------------------------------
router.use('/wallet', wallet);

// -------------------------------
// User wallet withdrawal routes
// -------------------------------
router.use('/withdrawal', withdrawal);

// -------------------------------
// User bank routes
// -------------------------------
router.use('/bank', bank);

// -------------------------------
// Transaction routes
// -------------------------------
router.use('/transaction', transaction);


// =============================================================================
// Admin routes
// =============================================================================

router.use('/admin', admin);

router.use('/admin/price', price);

// ----------------------
// Export router
// ----------------------
module.exports = router;
