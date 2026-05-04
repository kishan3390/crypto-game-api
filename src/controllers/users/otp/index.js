const { OTP } = require("../../../models");
const response = require("../../../config/response");
const { otp } = require("../../../utils");

// --------------------------------------------------------------
// Define otp controller
// --------------------------------------------------------------

const controller = {

  // -------------------------------------------------------
  // Create otp and send to a user
  // -------------------------------------------------------

  create: async (req, res) => {
    try {
      const randomOTP = otp.generate();
      const { email } = req.body;

      await OTP.updateOne(
        { email: email.toLowerCase() },
        {
          $set: { otp: randomOTP },
        },
        { upsert: true }
      );

      await otp.send(randomOTP, email);

      return response.success(
        res,
        "",
        "OTP sent successfully."
      );
    } catch (error) {
      return response.errors(res, error.message, 500);
    }
  },

};

// ------------------------------
// Export otp controller
// ------------------------------

module.exports = controller;
