const pool = require("../config/db");

class AuditLogRepository {
    async findAll({ page = 1, limit = 10, search = "" }) {
        const offset = (page - 1) * limit;
        const queryParams = [];
        let queryStr = `
            SELECT a.*, u.name as user_name, u.email as user_email 
            FROM audit_logs a
            LEFT JOIN users u ON a.user_id = u.id
            WHERE 1=1
        `;

        let paramCount = 1;

        if (search) {
            queryStr += ` AND (
                a.action ILIKE $${paramCount} OR 
                a.details ILIKE $${paramCount} OR 
                u.name ILIKE $${paramCount} OR 
                u.email ILIKE $${paramCount}
            )`;
            queryParams.push(`%${search}%`);
            paramCount++;
        }

        const countQueryStr = `SELECT COUNT(*) FROM (${queryStr}) AS count_tbl`;
        const countResult = await pool.query(countQueryStr, queryParams);
        const totalRecords = parseInt(countResult.rows[0].count);

        queryStr += ` ORDER BY a.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        queryParams.push(parseInt(limit));
        queryParams.push(offset);

        const result = await pool.query(queryStr, queryParams);
        const totalPages = Math.ceil(totalRecords / limit);

        return {
            data: result.rows,
            currentPage: parseInt(page),
            totalPages,
            totalRecords
        };
    }

    async create({ user_id = null, action, details = "", ip_address = "" }) {
        const result = await pool.query(`
            INSERT INTO audit_logs (user_id, action, details, ip_address, created_at)
            VALUES ($1, $2, $3, $4, NOW())
            RETURNING *
        `, [user_id, action, details, ip_address]);
        return result.rows[0];
    }
}

module.exports = new AuditLogRepository();
