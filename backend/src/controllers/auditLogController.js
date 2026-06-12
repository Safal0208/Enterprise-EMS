const auditLogService = require("../services/auditLogService");

exports.getAuditLogs = async (req, res, next) => {
    try {
        const { page, limit, search } = req.query;
        const result = await auditLogService.getAuditLogs({
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            search
        });
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};
