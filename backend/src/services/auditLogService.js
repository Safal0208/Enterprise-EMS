const auditLogRepository = require("../repositories/auditLogRepository");

class AuditLogService {
    async getAuditLogs(filters) {
        return await auditLogRepository.findAll(filters);
    }

    async logAction({ user_id = null, action, details = "", ip_address = "" }) {
        return await auditLogRepository.create({
            user_id,
            action,
            details,
            ip_address
        });
    }
}

module.exports = new AuditLogService();
