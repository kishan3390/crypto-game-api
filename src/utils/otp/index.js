const crypto = require("crypto");
const nodemailer = require("nodemailer");
const { signinOTPTemplate } = require("../../path");
const ejs = require("ejs");

const otp = {
  // ------------------------------------------------------
  // Generate random otp
  // ------------------------------------------------------

  generate: (length = 4) => {
    const characters = "0123456789";
    let otp = "";
    for (let i = 0; i < length; i++) {
      const randomIndex = crypto.randomInt(0, characters.length);
      otp += characters[randomIndex];
    }
    return Number(otp);
  },

  // -------------------------------------------------------
  // Sent otp to user email
  // -------------------------------------------------------

  send: async (otp, email) => {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAILHOST,
        port: process.env.EMAILPORT,
        auth: {
          user: process.env.EMAILUSER,
          pass: process.env.EMAILPASS,
        },
      });

      const templatePath = signinOTPTemplate;
      const html = await ejs.renderFile(templatePath, {
        otp: otp,
      });

      let mail = await transporter.sendMail({
        from: 'redfox.studio9001@gmail.com',
        to: email,
        subject: "Signin OTP",
        html: html,
      });
      console.log('m',mail)
    } catch (error) {
        console.log("Error in otp :-" , error?.message )
    }
  },
};

// --------------------------
// Export otp
// --------------------------
module.exports = otp;
