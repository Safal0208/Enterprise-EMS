const pool = require("../config/db");

class LeaveRepository {
    async findAll({ page = 1, limit = 10, search = "", status = "", leave_type = "", sortBy = "leave_id", sortOrder = "DESC" }) {
        const offset = (page - 1) * limit;
        const queryParams = [];
        let queryStr = `
            SELECT l.*, e.first_name, e.last_name, e.employee_code 
            FROM leaves l
            JOIN employees e ON l.employee_id = e.employee_id
            WHERE 1=1
        `;

        let paramCount = 1;

        if (search) {
            queryStr += ` AND (
                e.first_name ILIKE $${paramCount} OR 
                e.last_name ILIKE $${paramCount} OR
                l.leave_type ILIKE $${paramCount} OR
                l.reason ILIKE $${paramCount}
            )`;
            queryParams.push(`%${search}%`);
            paramCount++;
        }

        if (status) {
            queryStr += ` AND l.status = $${paramCount}`;
            queryParams.push(status);
            paramCount++;
        }

        if (leave_type) {
            queryStr += ` AND l.leave_type = $${paramCount}`;
            queryParams.push(leave_type);
            paramCount++;
        }

        const allowedSortFields = ["leave_id", "leave_type", "start_date", "end_date", "days", "status", "applied_date"];
        const verifiedSortBy = allowedSortFields.includes(sortBy) ? sortBy : "leave_id";
        const verifiedSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : "DESC";

        const countQueryStr = `SELECT COUNT(*) FROM (${queryStr}) AS count_tbl`;
        const countResult = await pool.query(countQueryStr, queryParams);
        const totalRecords = parseInt(countResult.rows[0].count);

        queryStr += ` ORDER BY l.${verifiedSortBy} ${verifiedSortOrder} LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        queryParams.push(parseInt(limit));
        queryParams.push(offset);

        const result = await pool.query(queryStr, queryParams);

        const data = result.rows.map(row => {
            const employee_name = `${row.first_name} ${row.last_name}`;
            return {
                ...row,
                employee_name
            };
        });

        const totalPages = Math.ceil(totalRecords / limit);

        return {
            data,
            currentPage: parseInt(page),
            totalPages,
            totalRecords
        };
    }

    async findById(id) {
        const result = await pool.query(`
            SELECT l.*, e.first_name, e.last_name, e.employee_code 
            FROM leaves l
            JOIN employees e ON l.employee_id = e.employee_id
            WHERE l.leave_id = $1
        `, [id]);

        if (result.rows.length === 0) return null;

        const row = result.rows[0];
        row.employee_name = `${row.first_name} ${row.last_name}`;
        return row;
    }

    async create({ employee_id, leave_type, start_date, end_date, days, reason, status = "Pending", applied_date = new Date() }) {
        const result = await pool.query(`
            INSERT INTO leaves (employee_id, leave_type, start_date, end_date, days, reason, status, applied_date, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
            RETURNING *
        `, [employee_id, leave_type, start_date, end_date, days, reason, status, applied_date]);
        return result.rows[0];
    }

    async update(id, data) {
        const { leave_type, start_date, end_date, days, reason, status } = data;

        const checkRes = await pool.query("SELECT * FROM leaves WHERE leave_id=$1", [id]);
        if (checkRes.rows.length === 0) return null;
        const existing = checkRes.rows[0];

        const uType = leave_type !== undefined ? leave_type : existing.leave_type;
        const uStart = start_date !== undefined ? start_date : existing.start_date;
        const uEnd = end_date !== undefined ? end_date : existing.end_date;
        const uDays = days !== undefined ? days : existing.days;
        const uReason = reason !== undefined ? reason : existing.reason;
        const uStatus = status !== undefined ? status : existing.status;

        const result = await pool.query(`
            UPDATE leaves 
            SET leave_type = $1, start_date = $2, end_date = $3, days = $4, reason = $5, status = $6, updated_at = NOW()
            WHERE leave_id = $7
            RETURNING *
        `, [uType, uStart, uEnd, uDays, uReason, uStatus, id]);

        return result.rows[0];
    }

    async updateStatus(id, status) {
        const result = await pool.query(`
            UPDATE leaves 
            SET status = $1, updated_at = NOW()
            WHERE leave_id = $2
            RETURNING *
        `, [status, id]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async delete(id) {
        const result = await pool.query("DELETE FROM leaves WHERE leave_id = $1 RETURNING *", [id]);
        return result.rows.length > 0;
    }
}

module.exports = new LeaveRepository();
