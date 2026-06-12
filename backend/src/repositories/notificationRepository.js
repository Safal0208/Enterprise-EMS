const pool = require("../config/db");

class NotificationRepository {
    async findAll({ page = 1, limit = 10, employee_id = null }) {
        const offset = (page - 1) * limit;
        const queryParams = [];
        let queryStr = `
            SELECT * FROM notifications 
            WHERE 1=1
        `;

        let paramCount = 1;

        if (employee_id) {
            queryStr += ` AND (employee_id = $${paramCount} OR employee_id IS NULL)`;
            queryParams.push(parseInt(employee_id));
            paramCount++;
        }

        const countQueryStr = `SELECT COUNT(*) FROM (${queryStr}) AS count_tbl`;
        const countResult = await pool.query(countQueryStr, queryParams);
        const totalRecords = parseInt(countResult.rows[0].count);

        queryStr += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        queryParams.push(parseInt(limit));
        queryParams.push(offset);

        const result = await pool.query(queryStr, queryParams);

        // Map read to boolean format expected by frontend notification list
        const data = result.rows.map(row => ({
            id: row.notification_id.toString(),
            title: row.title,
            message: row.message,
            read: row.is_read,
            type: row.type,
            created_at: row.created_at
        }));

        const totalPages = Math.ceil(totalRecords / limit);

        return {
            data,
            currentPage: parseInt(page),
            totalPages,
            totalRecords
        };
    }

    async create({ employee_id = null, title, message, type }) {
        const result = await pool.query(`
            INSERT INTO notifications (employee_id, title, message, type, is_read, created_at)
            VALUES ($1, $2, $3, $4, false, NOW())
            RETURNING *
        `, [employee_id, title, message, type]);
        return result.rows[0];
    }

    async markAsRead(id) {
        const result = await pool.query(`
            UPDATE notifications 
            SET is_read = true 
            WHERE notification_id = $1
            RETURNING *
        `, [id]);
        return result.rows.length > 0;
    }

    async markAllAsRead(employeeId = null) {
        let query = `UPDATE notifications SET is_read = true WHERE is_read = false`;
        const params = [];
        if (employeeId) {
            query += ` AND (employee_id = $1 OR employee_id IS NULL)`;
            params.push(employeeId);
        }
        await pool.query(query, params);
    }

    async delete(id) {
        const result = await pool.query("DELETE FROM notifications WHERE notification_id = $1 RETURNING *", [id]);
        return result.rows.length > 0;
    }

    async cleanOldNotifications(daysLimit = 30) {
        const result = await pool.query(`
            DELETE FROM notifications 
            WHERE created_at < NOW() - INTERVAL '1 day' * $1
        `, [daysLimit]);
        return result.rowCount;
    }
}

module.exports = new NotificationRepository();
