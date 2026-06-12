const express = require("express");
const settingsController = require("../controllers/settingsController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/organization", settingsController.getOrgSettings);
router.put("/organization", settingsController.updateOrgSettings);

router.get("/user", settingsController.getUserSettings);
router.put("/user", settingsController.updateUserSettings);

router.post("/change-password", settingsController.changePassword);

router.get("/sessions", settingsController.getActiveSessions);
router.delete("/sessions/:id", settingsController.deleteSession);

router.get("/login-activity", settingsController.getLoginHistory);

router.get("/export", settingsController.exportData);
router.post("/import", settingsController.importData);

module.exports = router;
