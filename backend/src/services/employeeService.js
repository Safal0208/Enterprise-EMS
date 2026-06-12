const employeeRepository = require("../repositories/employeeRepository");
const emailService = require("./emailService");

class EmployeeService {
    async getAllEmployees(filters) {
        return await employeeRepository.findAll(filters);
    }

    async getEmployeeById(id) {
        const employee = await employeeRepository.findById(id);
        if (!employee) {
            const error = new Error("Employee not found");
            error.statusCode = 404;
            throw error;
        }
        return employee;
    }

    async createEmployee(data) {
        // Enforce employee_code uniqueness or generation if not provided
        if (!data.employee_code) {
            const tempId = Date.now().toString().slice(-6);
            data.employee_code = `EMP${tempId}`;
        }
        
        const employee = await employeeRepository.create(data);

        // Send welcome email asynchronously
        try {
            await emailService.sendWelcomeEmail(employee.email, `${employee.first_name} ${employee.last_name}`);
        } catch (emailErr) {
            console.error("Welcome email failed to send:", emailErr.message);
        }

        return employee;
    }

    async updateEmployee(id, data) {
        const employee = await employeeRepository.update(id, data);
        if (!employee) {
            const error = new Error("Employee not found");
            error.statusCode = 404;
            throw error;
        }
        return employee;
    }

    async deleteEmployee(id) {
        const deleted = await employeeRepository.delete(id);
        if (!deleted) {
            const error = new Error("Employee not found");
            error.statusCode = 404;
            throw error;
        }
        return { message: "Employee Deleted" };
    }
}

module.exports = new EmployeeService();
