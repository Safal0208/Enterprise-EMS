const express = require("express");
const leaveController = require("../controllers/leaveController");
const authMiddleware = require("../middleware/authMiddleware");
const { validateLeaveApply, validateLeaveStatusUpdate } = require("../validators/leaveValidator");

const router = express.Router();

router.use(authMiddleware);

router.get("/", leaveController.getLeaves);
router.get("/:id", leaveController.getLeaveById);
router.post("/apply", validateLeaveApply, leaveController.applyLeave);
router.put("/:id/status", validateLeaveStatusUpdate, leaveController.updateLeaveStatus);
router.delete("/:id", leaveController.deleteLeave);

module.exports = router;
