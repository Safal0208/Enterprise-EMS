const winston = require("winston");
const path = require("path");

const logDirectory = path.join(__dirname, "../logs");

const format = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
);

const logger = winston.createLogger({
    level: "info",
    format: format,
    transports: [
        new winston.transports.File({ 
            filename: path.join(logDirectory, "error.log"), 
            level: "error" 
        }),
        new winston.transports.File({ 
            filename: path.join(logDirectory, "combined.log") 
        })
    ]
});

// Security and Login Specific Loggers
const securityLogger = winston.createLogger({
    level: "info",
    format: format,
    transports: [
        new winston.transports.File({ 
            filename: path.join(logDirectory, "security.log") 
        })
    ]
});

const loginLogger = winston.createLogger({
    level: "info",
    format: format,
    transports: [
        new winston.transports.File({ 
            filename: path.join(logDirectory, "login.log") 
        })
    ]
});

// Also print to console in development
if (process.env.NODE_ENV !== "production") {
    logger.add(new winston.transports.Console({
        format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
        )
    }));
    securityLogger.add(new winston.transports.Console({
        format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
        )
    }));
    loginLogger.add(new winston.transports.Console({
        format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
        )
    }));
}

module.exports = {
    logger,
    securityLogger,
    loginLogger
};
