const express = require("express");
const auditLogController = require("../controllers/auditLogController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", auditLogController.getAuditLogs);

module.exports = router;
