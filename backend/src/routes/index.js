const express = require("express");
const authRoutes = require("./authRoutes");
const employeeRoutes = require("./employeeRoutes");
const assetRoutes = require("./assetRoutes");
const leaveRoutes = require("./leaveRoutes");
const notificationRoutes = require("./notificationRoutes");
const departmentRoutes = require("./departmentRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const auditLogRoutes = require("./auditLogRoutes");
const skillsRoutes = require("./skillsRoutes");
const settingsRoutes = require("./settingsRoutes");
const payrollRoutes = require("./payrollRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/employees", employeeRoutes);
router.use("/assets", assetRoutes);
router.use("/leaves", leaveRoutes);
router.use("/notifications", notificationRoutes);
router.use("/departments", departmentRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/audit-logs", auditLogRoutes);
router.use("/skills", skillsRoutes);
router.use("/settings", settingsRoutes);
router.use("/payroll", payrollRoutes);

module.exports = router;
