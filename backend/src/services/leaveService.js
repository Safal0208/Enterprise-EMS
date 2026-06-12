const leaveRepository = require("../repositories/leaveRepository");
const employeeRepository = require("../repositories/employeeRepository");
const notificationRepository = require("../repositories/notificationRepository");
const emailService = require("./emailService");

class LeaveService {
    async getAllLeaves(filters) {
        return await leaveRepository.findAll(filters);
    }

    async getLeaveById(id) {
        const leave = await leaveRepository.findById(id);
        if (!leave) {
            const error = new Error("Leave record not found");
            error.statusCode = 404;
            throw error;
        }
        return leave;
    }

    async applyLeave(data) {
        const employee = await employeeRepository.findById(data.employee_id);
        if (!employee) {
            const error = new Error("Employee not found");
            error.statusCode = 404;
            throw error;
        }

        // Calculate days between start and end date if not provided
        if (!data.days) {
            const start = new Date(data.start_date);
            const end = new Date(data.end_date);
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            data.days = diffDays;
        }

        const leave = await leaveRepository.create(data);

        // Notify Admins/Managers via Notifications
        try {
            await notificationRepository.create({
                employee_id: null, // system-wide / admin notification
                title: "New Leave Request",
                message: `${employee.first_name} ${employee.last_name} has requested ${data.days} days of ${data.leave_type}.`,
                type: "leave"
            });
        } catch (notifErr) {
            console.error("Failed to create leave application notification:", notifErr.message);
        }

        return leave;
    }

    async updateLeave(id, data) {
        const leave = await leaveRepository.update(id, data);
        if (!leave) {
            const error = new Error("Leave record not found");
            error.statusCode = 404;
            throw error;
        }
        return leave;
    }

    async updateLeaveStatus(id, status, comments = "") {
        const allowedStatuses = ["Pending", "Approved", "Rejected"];
        if (!allowedStatuses.includes(status)) {
            const error = new Error("Invalid leave status");
            error.statusCode = 400;
            throw error;
        }

        const leave = await leaveRepository.findById(id);
        if (!leave) {
            const error = new Error("Leave record not found");
            error.statusCode = 404;
            throw error;
        }

        const updatedLeave = await leaveRepository.updateStatus(id, status);

        // Fetch employee to send email
        const employee = await employeeRepository.findById(leave.employee_id);
        if (employee) {
            // Notify Employee
            try {
                await notificationRepository.create({
                    employee_id: employee.employee_id,
                    title: `Leave Request ${status}`,
                    message: `Your request for ${leave.leave_type} has been ${status.toLowerCase()}${comments ? `: "${comments}"` : "."}`,
                    type: "leave"
                });
            } catch (notifErr) {
                console.error("Failed to create leave update notification:", notifErr.message);
            }

            // Email status
            try {
                await emailService.sendLeaveStatusEmail(
                    employee.email,
                    `${employee.first_name} ${employee.last_name}`,
                    leave.leave_type,
                    status,
                    comments
                );
            } catch (emailErr) {
                console.error("Failed to send leave status email:", emailErr.message);
            }
        }

        return updatedLeave;
    }

    async deleteLeave(id) {
        const deleted = await leaveRepository.delete(id);
        if (!deleted) {
            const error = new Error("Leave record not found");
            error.statusCode = 404;
            throw error;
        }
        return { message: "Leave Record Deleted" };
    }
}

module.exports = new LeaveService();
