const notificationService = require("../services/notificationService");

exports.getNotifications = async (req, res, next) => {
    try {
        const { page, limit } = req.query;
        // If employee has a profile associated, we can filter. Otherwise get general system ones
        const employeeId = req.user && req.user.role !== "Admin" ? req.user.id : null;
        
        const result = await notificationService.getAllNotifications({
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            employee_id: employeeId
        });
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

exports.markAsRead = async (req, res, next) => {
    try {
        const { id } = req.params;
        const response = await notificationService.markAsRead(parseInt(id));
        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};

exports.markAllAsRead = async (req, res, next) => {
    try {
        const employeeId = req.user && req.user.role !== "Admin" ? req.user.id : null;
        const response = await notificationService.markAllAsRead(employeeId);
        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};

exports.deleteNotification = async (req, res, next) => {
    try {
        const { id } = req.params;
        const response = await notificationService.deleteNotification(parseInt(id));
        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};
