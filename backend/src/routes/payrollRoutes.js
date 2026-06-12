const express = require("express");
const payrollController = require("../controllers/payrollController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authMiddleware);

// Salary Structures CRUD
router.get("/salary-structures", payrollController.getSalaryStructures);
router.get("/salary-structures/:empId", payrollController.getSalaryStructureByEmpId);
router.post("/salary-structures", payrollController.upsertSalaryStructure);
router.delete("/salary-structures/:empId", payrollController.deleteSalaryStructure);

// Payroll Run Processing & Reprocessing
router.get("/runs", payrollController.getPayrolls);
router.post("/runs/generate", payrollController.generatePayrolls);
router.put("/runs/:id", payrollController.updatePayroll);
router.post("/runs/process", payrollController.processPayroll);

// Summary Dashboard stats & Auditing
router.get("/summary", payrollController.getPayrollSummary);
router.get("/audit-logs", payrollController.getPayrollAuditLogs);

// Single Employee Monthly Payslip
router.get("/payslip/:empId/:month", payrollController.getPayslip);

module.exports = router;
