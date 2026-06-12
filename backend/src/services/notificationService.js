const notificationRepository = require("../repositories/notificationRepository");

class NotificationService {
    async getAllNotifications(filters) {
        return await notificationRepository.findAll(filters);
    }

    async createNotification(data) {
        return await notificationRepository.create(data);
    }

    async markAsRead(id) {
        const marked = await notificationRepository.markAsRead(id);
        if (!marked) {
            const error = new Error("Notification not found");
            error.statusCode = 404;
            throw error;
        }
        return { message: "Notification marked as read" };
    }

    async markAllAsRead(employeeId) {
        await notificationRepository.markAllAsRead(employeeId);
        return { message: "All notifications marked as read" };
    }

    async deleteNotification(id) {
        const deleted = await notificationRepository.delete(id);
        if (!deleted) {
            const error = new Error("Notification not found");
            error.statusCode = 404;
            throw error;
        }
        return { message: "Notification Deleted" };
    }
}

module.exports = new NotificationService();
