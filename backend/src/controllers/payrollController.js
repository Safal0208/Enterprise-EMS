const payrollRepository = require("../repositories/payrollRepository");
const pool = require("../config/db");

// Helper to get employee ID for Employee role
const getEmployeeIdFromUser = async (user) => {
  if (user.role === "Employee") {
    const empRes = await pool.query("SELECT employee_id FROM employees WHERE email = $1", [user.email]);
    if (empRes.rows.length === 0) {
      const err = new Error("No employee profile found matching your login credentials");
      err.statusCode = 404;
      throw err;
    }
    return empRes.rows[0].employee_id;
  }
  return null;
};

// 1. Salary Structures CRUD
exports.getSalaryStructures = async (req, res, next) => {
  try {
    const isAuthorized = ["Admin", "HR Manager", "Payroll Manager"].includes(req.user.role);
    if (!isAuthorized) {
      const err = new Error("Access Denied: Insufficient permissions");
      err.statusCode = 403;
      throw err;
    }

    const list = await payrollRepository.findSalaryStructures();
    res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

exports.getSalaryStructureByEmpId = async (req, res, next) => {
  try {
    const { empId } = req.params;
    const currentEmpId = await getEmployeeIdFromUser(req.user);

    if (req.user.role === "Employee" && String(currentEmpId) !== String(empId)) {
      const err = new Error("Access Denied: You cannot view other employees' salary structures");
      err.statusCode = 403;
      throw err;
    }

    const structure = await payrollRepository.findSalaryStructureByEmployeeId(parseInt(empId));
    res.status(200).json({ success: true, data: structure });
  } catch (error) {
    next(error);
  }
};

exports.upsertSalaryStructure = async (req, res, next) => {
  try {
    const isAuthorized = ["Admin", "HR Manager", "Payroll Manager"].includes(req.user.role);
    if (!isAuthorized) {
      const err = new Error("Access Denied: Insufficient permissions");
      err.statusCode = 403;
      throw err;
    }

    const { employee_id, basic_salary, hra, allowances, deductions } = req.body;
    if (!employee_id) {
      const err = new Error("Employee ID is required");
      err.statusCode = 400;
      throw err;
    }

    // Get old value for audit logging
    const oldVal = await payrollRepository.findSalaryStructureByEmployeeId(parseInt(employee_id));

    const result = await payrollRepository.upsertSalaryStructure({
      employee_id: parseInt(employee_id),
      basic_salary: parseFloat(basic_salary || 0),
      hra: parseFloat(hra || 0),
      allowances: parseFloat(allowances || 0),
      deductions: parseFloat(deductions || 0),
    });

    await payrollRepository.logPayrollAudit(
      req.user.id,
      req.user.name,
      oldVal ? "SALARY_STRUCTURE_UPDATE" : "SALARY_STRUCTURE_CREATE",
      oldVal,
      result,
      req.ip
    );

    res.status(200).json({
      success: true,
      message: "Salary structure saved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteSalaryStructure = async (req, res, next) => {
  try {
    const isAuthorized = ["Admin", "HR Manager", "Payroll Manager"].includes(req.user.role);
    if (!isAuthorized) {
      const err = new Error("Access Denied: Insufficient permissions");
      err.statusCode = 403;
      throw err;
    }

    const { empId } = req.params;
    const oldVal = await payrollRepository.findSalaryStructureByEmployeeId(parseInt(empId));
    if (!oldVal) {
      const err = new Error("Salary structure not found");
      err.statusCode = 404;
      throw err;
    }

    const success = await payrollRepository.deleteSalaryStructure(parseInt(empId));

    if (success) {
      await payrollRepository.logPayrollAudit(
        req.user.id,
        req.user.name,
        "SALARY_STRUCTURE_DELETE",
        oldVal,
        null,
        req.ip
      );
    }

    res.status(200).json({
      success: true,
      message: "Salary structure deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// 2. Payroll Generation & Runs
exports.getPayrolls = async (req, res, next) => {
  try {
    const { month } = req.query;
    const currentEmpId = await getEmployeeIdFromUser(req.user);

    let list;
    if (req.user.role === "Employee") {
      // Employees can only fetch their own payroll rows
      const allPayrolls = await payrollRepository.findPayrolls(month);
      list = allPayrolls.filter(p => String(p.employee_id) === String(currentEmpId));
    } else {
      list = await payrollRepository.findPayrolls(month);
    }

    res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

exports.generatePayrolls = async (req, res, next) => {
  try {
    const isAuthorized = ["Admin", "HR Manager", "Payroll Manager"].includes(req.user.role);
    if (!isAuthorized) {
      const err = new Error("Access Denied: Insufficient permissions");
      err.statusCode = 403;
      throw err;
    }

    const { month } = req.body; // Format: YYYY-MM
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      const err = new Error("Valid month format YYYY-MM is required");
      err.statusCode = 400;
      throw err;
    }

    const employees = await payrollRepository.findActiveEmployeesWithSalaryStructure();
    if (employees.length === 0) {
      const err = new Error("No active employees with configured salary structures found");
      err.statusCode = 404;
      throw err;
    }

    const payrollRecords = employees.map(emp => ({
      employee_id: emp.employee_id,
      month,
      basic_salary: parseFloat(emp.basic_salary),
      hra: parseFloat(emp.hra),
      allowances: parseFloat(emp.allowances),
      deductions: parseFloat(emp.deductions)
    }));

    const count = await payrollRepository.createBulkPayrolls(payrollRecords);

    await payrollRepository.logPayrollAudit(
      req.user.id,
      req.user.name,
      "PAYROLL_GENERATE",
      null,
      { month, generatedCount: count },
      req.ip
    );

    res.status(200).json({
      success: true,
      message: `Successfully generated ${count} draft payroll records for ${month}.`,
    });
  } catch (error) {
    next(error);
  }
};

exports.updatePayroll = async (req, res, next) => {
  try {
    const isAuthorized = ["Admin", "HR Manager", "Payroll Manager"].includes(req.user.role);
    if (!isAuthorized) {
      const err = new Error("Access Denied: Insufficient permissions");
      err.statusCode = 403;
      throw err;
    }

    const { id } = req.params;
    const { bonus, incentives, status } = req.body;

    const oldVal = await payrollRepository.findPayrollById(parseInt(id));
    if (!oldVal) {
      const err = new Error("Payroll record not found");
      err.statusCode = 404;
      throw err;
    }

    const result = await payrollRepository.updatePayrollRecord(parseInt(id), {
      bonus,
      incentives,
      status
    });

    await payrollRepository.logPayrollAudit(
      req.user.id,
      req.user.name,
      "PAYROLL_RECORD_UPDATE",
      oldVal,
      result,
      req.ip
    );

    res.status(200).json({
      success: true,
      message: "Payroll record updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.processPayroll = async (req, res, next) => {
  try {
    const isAuthorized = ["Admin", "HR Manager", "Payroll Manager"].includes(req.user.role);
    if (!isAuthorized) {
      const err = new Error("Access Denied: Insufficient permissions");
      err.statusCode = 403;
      throw err;
    }

    const { month } = req.body;
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      const err = new Error("Valid month format YYYY-MM is required");
      err.statusCode = 400;
      throw err;
    }

    const processed = await payrollRepository.processPayrollForMonth(month);

    await payrollRepository.logPayrollAudit(
      req.user.id,
      req.user.name,
      "PAYROLL_MONTH_PROCESS",
      { month, status: "Generated" },
      { month, status: "Processed", processedCount: processed.length },
      req.ip
    );

    res.status(200).json({
      success: true,
      message: `Successfully finalized and processed ${processed.length} payroll records for ${month}.`,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Payslips & Summary Reports
exports.getPayslip = async (req, res, next) => {
  try {
    const { empId, month } = req.params;
    const currentEmpId = await getEmployeeIdFromUser(req.user);

    if (req.user.role === "Employee" && String(currentEmpId) !== String(empId)) {
      const err = new Error("Access Denied: You cannot view other employees' payslips");
      err.statusCode = 403;
      throw err;
    }

    const payroll = await payrollRepository.findPayrollByEmployeeAndMonth(parseInt(empId), month);
    if (!payroll) {
      const err = new Error(`Payslip not found for employee ID ${empId} in month ${month}`);
      err.statusCode = 404;
      throw err;
    }

    res.status(200).json({ success: true, data: payroll });
  } catch (error) {
    next(error);
  }
};

exports.getPayrollSummary = async (req, res, next) => {
  try {
    const isAuthorized = ["Admin", "HR Manager", "Payroll Manager"].includes(req.user.role);
    if (!isAuthorized) {
      const err = new Error("Access Denied: Insufficient permissions");
      err.statusCode = 403;
      throw err;
    }

    const summary = await payrollRepository.findPayrollSummary();
    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};

exports.getPayrollAuditLogs = async (req, res, next) => {
  try {
    const isAuthorized = ["Admin", "HR Manager", "Payroll Manager"].includes(req.user.role);
    if (!isAuthorized) {
      const err = new Error("Access Denied: Insufficient permissions");
      err.statusCode = 403;
      throw err;
    }

    const logs = await payrollRepository.findPayrollAuditLogs();
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};
