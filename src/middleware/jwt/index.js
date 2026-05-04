const jwt = require("jsonwebtoken");
const { response } = require("../../config");

// ---------------------------------------------------------
// Verify token
// ---------------------------------------------------------

const verify = async (
  req,
  res,
  next
) => {
  try {
    const token = req.header("Authorization")?.slice(7) || "";

    if (!token) {
      return response.errors(res, "Authentication failed: Please provide token .");
    }

    jwt.verify(
      token,
      process.env.JWT_SECRET_KEY,
      (err, decodedToken) => {
        if (err) {
          return response.errors(
            res,
            "Invalid Authentication, Please login again.",
            400
          );
        }
        req.user = decodedToken;
        next();
      }
    );
  } catch (error) {
    return response.errors(res, error.message, 500);
  }
};

// ---------------------------
// Export token verify
// ---------------------------
module.exports = verify;
