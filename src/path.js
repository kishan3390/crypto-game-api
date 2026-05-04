const path = require('path');

// ------------------------------------------
// Exports signin otp template path
// ------------------------------------------

const signinOTPTemplate = path.join(__dirname, 'templates', 'signupOTP.ejs');


// ----------------------------
// Exports all path
// ----------------------------
module.exports = {
    signinOTPTemplate,
}
