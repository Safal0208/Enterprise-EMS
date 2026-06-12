const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
    getEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
} = require("../controllers/employeeController");
const { validateEmployeeCreate, validateEmployeeUpdate } = require("../validators/employeeValidator");

const router = express.Router();

// Apply auth middleware to protect all employee routes
router.use(authMiddleware);

router.get("/", getEmployees);
router.get("/:id", getEmployeeById);
router.post("/", validateEmployeeCreate, createEmployee);
router.put("/:id", validateEmployeeUpdate, updateEmployee);
router.delete("/:id", deleteEmployee);

module.exports = router;