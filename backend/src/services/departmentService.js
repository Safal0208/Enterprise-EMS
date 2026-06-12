const departmentRepository = require("../repositories/departmentRepository");

class DepartmentService {
    async getAllDepartments() {
        return await departmentRepository.findAll();
    }

    async getDepartmentById(id) {
        const department = await departmentRepository.findById(id);
        if (!department) {
            const error = new Error("Department not found");
            error.statusCode = 404;
            throw error;
        }
        return department;
    }

    async createDepartment(data) {
        return await departmentRepository.create(data);
    }

    async updateDepartment(id, data) {
        const department = await departmentRepository.update(id, data);
        if (!department) {
            const error = new Error("Department not found");
            error.statusCode = 404;
            throw error;
        }
        return department;
    }

    async deleteDepartment(id) {
        const deleted = await departmentRepository.delete(id);
        if (!deleted) {
            const error = new Error("Department not found or delete failed");
            error.statusCode = 404;
            throw error;
        }
        return { success: true, message: "Department deleted successfully" };
    }
}

module.exports = new DepartmentService();
