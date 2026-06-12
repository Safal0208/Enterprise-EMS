const express = require("express");
const skillsController = require("../controllers/skillsController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", skillsController.getSkills);
router.post("/", skillsController.createSkill);
router.delete("/:id", skillsController.deleteSkill);

module.exports = router;
