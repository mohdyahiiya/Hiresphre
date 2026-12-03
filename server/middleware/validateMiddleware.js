const mongoose = require('mongoose');
const { sendError } = require('../utils/apiResponse');

const validateObjectId = (...paramNames) => {
  return (req, res, next) => {
    for (const param of paramNames) {
      const value = req.params[param];
      if (value && !mongoose.Types.ObjectId.isValid(value)) {
        return sendError(res, 400, `Invalid identifier for ${param}.`);
      }
    }
    next();
  };
};

module.exports = { validateObjectId };
