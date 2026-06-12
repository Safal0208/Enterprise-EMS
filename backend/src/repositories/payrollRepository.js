const pool = require("../config/db");

class PayrollRepository {
  async findSalaryStructures() {
    const result = await pool.query(`
      SELECT ss.*, e.first_name, e.last_name, e.employee_code, d.department_name
      FROM salary_structures ss
      JOIN employees e ON ss.employee_id = e.employee_id
      LEFT JOIN departments d ON e.department_id = d.department_id
      ORDER BY e.employee_id
    `);
    return result.rows;
  }

  async findSalaryStructureByEmployeeId(employeeId) {
    const result = await pool.query(
      `SELECT ss.*, e.first_name, e.last_name, e.employee_code, d.department_name
       FROM salary_structures ss
       JOIN employees e ON ss.employee_id = e.employee_id
       LEFT JOIN departments d ON e.department_id = d.department_id
       WHERE ss.employee_id = $1`,
      [employeeId]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async upsertSalaryStructure({ employee_id, basic_salary, hra, allowances, deductions }) {
    const result = await pool.query(
      `INSERT INTO salary_structures (employee_id, basic_salary, hra, allowances, deductions, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (employee_id) DO UPDATE
       SET basic_salary = EXCLUDED.basic_salary,
           hra = EXCLUDED.hra,
           allowances = EXCLUDED.allowances,
           deductions = EXCLUDED.deductions,
           updated_at = NOW()
       RETURNING *`,
      [employee_id, basic_salary, hra, allowances, deductions]
    );
    return result.rows[0];
  }

  async deleteSalaryStructure(employeeId) {
    const result = await pool.query(
      "DELETE FROM salary_structures WHERE employee_id = $1 RETURNING *",
      [employeeId]
    );
    return result.rows.length > 0;
  }

  async findPayrolls(month = null) {
    let query = `
      SELECT p.*, e.first_name, e.last_name, e.employee_code, d.department_name, e.email, e.designation
      FROM payrolls p
      JOIN employees e ON p.employee_id = e.employee_id
      LEFT JOIN departments d ON e.department_id = d.department_id
    `;
    const params = [];
    if (month) {
      query += ` WHERE p.month = $1 `;
      params.push(month);
    }
    query += ` ORDER BY p.month DESC, e.employee_id `;
    const result = await pool.query(query, params);
    return result.rows;
  }

  async findPayrollByEmployeeAndMonth(employeeId, month) {
    const result = await pool.query(
      `SELECT p.*, e.first_name, e.last_name, e.employee_code, d.department_name, e.email, e.designation
       FROM payrolls p
       JOIN employees e ON p.employee_id = e.employee_id
       LEFT JOIN departments d ON e.department_id = d.department_id
       WHERE p.employee_id = $1 AND p.month = $2`,
      [employeeId, month]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async findPayrollById(id) {
    const result = await pool.query(
      `SELECT p.*, e.first_name, e.last_name, e.employee_code, d.department_name, e.email, e.designation
       FROM payrolls p
       JOIN employees e ON p.employee_id = e.employee_id
       LEFT JOIN departments d ON e.department_id = d.department_id
       WHERE p.id = $1`,
      [id]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async findActiveEmployeesWithSalaryStructure() {
    const result = await pool.query(`
      SELECT e.employee_id, ss.basic_salary, ss.hra, ss.allowances, ss.deductions
      FROM employees e
      JOIN salary_structures ss ON e.employee_id = ss.employee_id
      WHERE e.status = 'Active'
    `);
    return result.rows;
  }

  async createBulkPayrolls(payrollRecords) {
    if (payrollRecords.length === 0) return 0;
    
    const client = await pool.connect();
    let count = 0;
    try {
      await client.query("BEGIN");
      for (const record of payrollRecords) {
        const res = await client.query(
          `INSERT INTO payrolls (employee_id, month, basic_salary, hra, allowances, bonus, incentives, deductions, net_salary, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Generated')
           ON CONFLICT (employee_id, month) DO UPDATE
           SET basic_salary = EXCLUDED.basic_salary,
               hra = EXCLUDED.hra,
               allowances = EXCLUDED.allowances,
               deductions = EXCLUDED.deductions,
               net_salary = EXCLUDED.basic_salary + EXCLUDED.hra + EXCLUDED.allowances + payrolls.bonus + payrolls.incentives - EXCLUDED.deductions,
               updated_at = NOW()
           RETURNING *`,
          [
            record.employee_id,
            record.month,
            record.basic_salary,
            record.hra,
            record.allowances,
            0.00, // bonus
            0.00, // incentives
            record.deductions,
            record.basic_salary + record.hra + record.allowances - record.deductions
          ]
        );
        if (res.rows.length > 0) count++;
      }
      await client.query("COMMIT");
      return count;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async updatePayrollRecord(id, { bonus, incentives, status }) {
    const existing = await this.findPayrollById(id);
    if (!existing) return null;

    const uBonus = bonus !== undefined ? parseFloat(bonus) : parseFloat(existing.bonus);
    const uIncentives = incentives !== undefined ? parseFloat(incentives) : parseFloat(existing.incentives);
    const uStatus = status !== undefined ? status : existing.status;
    const uProcessedAt = uStatus === 'Processed' && existing.status !== 'Processed' ? 'NOW()' : (uStatus === 'Processed' ? 'processed_at' : 'NULL');

    const netSalary = parseFloat(existing.basic_salary) + parseFloat(existing.hra) + parseFloat(existing.allowances) + uBonus + uIncentives - parseFloat(existing.deductions);

    const result = await pool.query(
      `UPDATE payrolls
       SET bonus = $1, incentives = $2, status = $3, net_salary = $4, processed_at = ${uProcessedAt === 'NOW()' ? 'NOW()' : uProcessedAt === 'NULL' ? 'NULL' : 'processed_at'}, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [uBonus, uIncentives, uStatus, netSalary, id]
    );
    return result.rows[0];
  }

  async processPayrollForMonth(month) {
    const result = await pool.query(
      `UPDATE payrolls
       SET status = 'Processed', processed_at = NOW(), updated_at = NOW()
       WHERE month = $1 AND status = 'Generated'
       RETURNING *`,
      [month]
    );
    return result.rows;
  }

  async findPayrollSummary() {
    // Total payroll cost, breakdown of processed vs generated draft count, monthly cost trends.
    const summaryRes = await pool.query(`
      SELECT 
        COALESCE(SUM(CASE WHEN status = 'Processed' THEN net_salary ELSE 0 END), 0) as total_processed_cost,
        COALESCE(SUM(CASE WHEN status = 'Generated' THEN net_salary ELSE 0 END), 0) as total_draft_cost,
        COUNT(CASE WHEN status = 'Processed' THEN 1 END) as count_processed,
        COUNT(CASE WHEN status = 'Generated' THEN 1 END) as count_draft
      FROM payrolls
    `);

    const deptBreakdown = await pool.query(`
      SELECT 
        d.department_name,
        COALESCE(SUM(p.net_salary), 0) as total_cost,
        COUNT(p.id) as employee_count
      FROM payrolls p
      JOIN employees e ON p.employee_id = e.employee_id
      JOIN departments d ON e.department_id = d.department_id
      WHERE p.status = 'Processed'
      GROUP BY d.department_name
      ORDER BY total_cost DESC
    `);

    const monthlyTrends = await pool.query(`
      SELECT 
        month,
        COALESCE(SUM(net_salary), 0) as total_cost,
        COALESCE(SUM(CASE WHEN status = 'Processed' THEN net_salary ELSE 0 END), 0) as processed_cost
      FROM payrolls
      GROUP BY month
      ORDER BY month ASC
      LIMIT 12
    `);

    return {
      summary: summaryRes.rows[0],
      departmentBreakdown: deptBreakdown.rows,
      monthlyTrends: monthlyTrends.rows
    };
  }

  // Audit Logs
  async logPayrollAudit(userId, username, action, oldValue, newValue, ipAddress) {
    await pool.query(
      `INSERT INTO payroll_audit_logs (user_id, username, action, old_value, new_value, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId,
        username,
        action,
        oldValue ? JSON.stringify(oldValue) : null,
        newValue ? JSON.stringify(newValue) : null,
        ipAddress
      ]
    );
  }

  async findPayrollAuditLogs() {
    const result = await pool.query(
      "SELECT * FROM payroll_audit_logs ORDER BY timestamp DESC LIMIT 100"
    );
    return result.rows;
  }
}

module.exports = new PayrollRepository();
