const leaveService = require("../services/leaveService");
const auditLogService = require("../services/auditLogService");

exports.getLeaves = async (req, res, next) => {
    try {
        const { page, limit, search, status, leave_type, sortBy, sortOrder } = req.query;
        const result = await leaveService.getAllLeaves({
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            search,
            status,
            leave_type,
            sortBy,
            sortOrder
        });
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

exports.getLeaveById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const leave = await leaveService.getLeaveById(parseInt(id));
        res.status(200).json(leave);
    } catch (error) {
        next(error);
    }
};

exports.applyLeave = async (req, res, next) => {
    try {
        const leave = await leaveService.applyLeave(req.body);

        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "LEAVE_APPLY",
            details: `Applied for leave: ID ${leave.leave_id} (${leave.leave_type})`,
            ip_address: req.ip
        });

        res.status(201).json({
            message: "Leave Request Submitted",
            leave
        });
    } catch (error) {
        next(error);
    }
};

exports.updateLeaveStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, comments } = req.body;
        if (!status) {
            const error = new Error("status is required");
            error.statusCode = 400;
            return next(error);
        }

        const leave = await leaveService.updateLeaveStatus(parseInt(id), status, comments);

        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: `LEAVE_STATUS_${status.toUpperCase()}`,
            details: `Updated leave status to ${status} for ID: ${id}. Comments: ${comments || 'none'}`,
            ip_address: req.ip
        });

        res.status(200).json({
            message: `Leave Request ${status}`,
            leave
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteLeave = async (req, res, next) => {
    try {
        const { id } = req.params;
        const response = await leaveService.deleteLeave(parseInt(id));

        await auditLogService.logAction({
            user_id: req.user ? req.user.id : null,
            action: "LEAVE_DELETE",
            details: `Deleted leave request ID: ${id}`,
            ip_address: req.ip
        });

        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};
