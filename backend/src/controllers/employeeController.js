const employeeService = require("../services/employeeService");
const auditLogService = require("../services/auditLogService");

exports.getEmployees = async (req, res, next) => {
    try {
        const { page, limit, search, department_id, status, sortBy, sortOrder } = req.query;
        const result = await employeeService.getAllEmployees({
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            search,
            department_id,
            status,
            sortBy,
            sortOrder
        });

        // To maintain backward compatibility with the old simple array response:
        // If it is requested directly through the old path /api/employees, 
        // we can check if page/limit params exist. If they do not, we can return just the array.
        // But to be fully compliant, let's look at the request headers or path, or support both.
        // Return paginated response if requested, otherwise raw array if it's the old API.
        if (req.originalUrl.startsWith("/api/v1") || page || limit) {
            res.status(200).json(result);
        } else {
            res.status(200).json(result.data);
        }
    } catch (error) {
        next(error);
    }
};

exports.getEmployeeById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const employee = await employeeService.getEmployeeById(parseInt(id));
        res.status(200).json(employee);
    } catch (error) {
        next(error);
    }
};

exports.createEmployee = async (req, res, next) => {
    try {
        const employee = await employeeService.createEmployee(req.body);

        // Audit log
        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "EMPLOYEE_CREATE",
            details: `Created employee: ${employee.first_name} ${employee.last_name} (${employee.employee_code})`,
            ip_address: req.ip
        });

        res.status(201).json({
            message: "Employee Created",
            employee
        });
    } catch (error) {
        next(error);
    }
};

exports.updateEmployee = async (req, res, next) => {
    try {
        const { id } = req.params;
        const employee = await employeeService.updateEmployee(parseInt(id), req.body);

        // Audit log
        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "EMPLOYEE_UPDATE",
            details: `Updated employee ID: ${id} (${employee.first_name} ${employee.last_name})`,
            ip_address: req.ip
        });

        res.status(200).json({
            message: "Employee Updated",
            employee
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteEmployee = async (req, res, next) => {
    try {
        const { id } = req.params;
        const response = await employeeService.deleteEmployee(parseInt(id));

        // Audit log
        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "EMPLOYEE_DELETE",
            details: `Deleted employee ID: ${id}`,
            ip_address: req.ip
        });

        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};