const { logger } = require("../utils/logger");

module.exports = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    // Log the error
    logger.error({
        message: err.message,
        stack: err.stack,
        statusCode,
        path: req.originalUrl,
        method: req.method,
        ip: req.ip
    });

    res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        // Include stack trace only in development
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined
    });
};
