
// --------------------------------------------------------
// API response handler
// --------------------------------------------------------

const response = {

  // ---------------------------------------------------------------
  // Success response
  // ---------------------------------------------------------------

  success: (res, data, message, statusCode = 200) => {
    return res
      .status(statusCode)
      .json({ success: true, message: message, data: data });
  },

  // ---------------------------------------------------------------
  // Error response
  // ---------------------------------------------------------------
  
  errors: (res, message, statusCode = 200, error = "") => {
    return res
      .status(statusCode)
      .json({ success: false, message: message, errors: error });
  },
};

// -----------------------------------------------------
// Export response handler
// -----------------------------------------------------
module.exports = response;
