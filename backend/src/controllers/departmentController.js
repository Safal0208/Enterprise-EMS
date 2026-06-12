const departmentService = require("../services/departmentService");

exports.getDepartments = async (req, res, next) => {
    try {
        const departments = await departmentService.getAllDepartments();
        res.status(200).json(departments);
    } catch (error) {
        next(error);
    }
};

exports.getDepartmentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const department = await departmentService.getDepartmentById(parseInt(id));
        res.status(200).json(department);
    } catch (error) {
        next(error);
    }
};

exports.createDepartment = async (req, res, next) => {
    try {
        const department = await departmentService.createDepartment(req.body);
        res.status(201).json({
            message: "Department Created",
            department
        });
    } catch (error) {
        next(error);
    }
};

exports.updateDepartment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const department = await departmentService.updateDepartment(parseInt(id), req.body);
        res.status(200).json({
            message: "Department Updated",
            department
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteDepartment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await departmentService.deleteDepartment(parseInt(id));
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

// Expose Roles
exports.getRoles = (req, res, next) => {
    try {
        const roles = ["Admin", "HR Manager", "Payroll Manager", "Employee"];
        res.status(200).json(roles);
    } catch (error) {
        next(error);
    }
};

// Expose Asset Categories
exports.getAssetCategories = (req, res, next) => {
    try {
        const categories = ["Laptop", "Monitor", "Mobile", "Keyboard", "Headset", "Mouse"];
        res.status(200).json(categories);
    } catch (error) {
        next(error);
    }
};
