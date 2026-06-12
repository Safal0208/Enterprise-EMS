require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

// Global request counter for monitoring
global.apiRequestsCount = 0;

const v1Router = require("./routes/index");
const oldEmployeeRoutes = require("./routes/employeeRoutes");
const upload = require("./middleware/uploadMiddleware");
const errorHandler = require("./middleware/errorHandler");
const pool = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Disable caching for REST API responses
app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    next();
});

// API request logger middleware (increments metric counter)
app.use((req, res, next) => {
    global.apiRequestsCount++;
    next();
});

// Structured static upload assets
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Versioned APIs
app.use("/api/v1", v1Router);

// Backward compatibility: keep original endpoint path functional
app.use("/api/employees", oldEmployeeRoutes);

// Structured uploads route
app.post("/api/v1/upload/:type", upload.single("file"), (req, res, next) => {
    try {
        if (!req.file) {
            const error = new Error("No file uploaded");
            error.statusCode = 400;
            return next(error);
        }
        res.status(200).json({
            success: true,
            message: "File uploaded successfully",
            filePath: `/uploads/${req.params.type}/${req.file.filename}`
        });
    } catch (err) {
        next(err);
    }
});

// Monitoring Health Endpoint
const healthHandler = async (req, res, next) => {
    try {
        let dbStatus = "Disconnected";
        try {
            const result = await pool.query("SELECT 1");
            if (result.rows.length > 0) dbStatus = "Connected";
        } catch (dbErr) {
            dbStatus = `Disconnected: ${dbErr.message}`;
        }

        res.status(200).json({
            status: "UP",
            database: dbStatus,
            uptime: process.uptime(),
            memory: process.memoryUsage()
        });
    } catch (err) {
        next(err);
    }
};

app.get("/api/v1/health", healthHandler);
app.get("/api/health", healthHandler);

// Root API Endpoint
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Enterprise EAMS API Running",
    });
});

// Centralized Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;