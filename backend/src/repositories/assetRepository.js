const pool = require("../config/db");

class AssetRepository {
    async findAll({ page = 1, limit = 10, search = "", status = "", type = "", sortBy = "asset_id", sortOrder = "DESC" }) {
        const offset = (page - 1) * limit;
        const queryParams = [];
        let queryStr = `
            SELECT a.*, e.first_name, e.last_name, e.employee_code 
            FROM assets a
            LEFT JOIN employees e ON a.assigned_to_id = e.employee_id
            WHERE 1=1
        `;

        let paramCount = 1;

        if (search) {
            queryStr += ` AND (
                a.name ILIKE $${paramCount} OR 
                a.serial_number ILIKE $${paramCount} OR
                e.first_name ILIKE $${paramCount} OR
                e.last_name ILIKE $${paramCount}
            )`;
            queryParams.push(`%${search}%`);
            paramCount++;
        }

        if (status) {
            queryStr += ` AND a.status = $${paramCount}`;
            queryParams.push(status);
            paramCount++;
        }

        if (type) {
            queryStr += ` AND a.type = $${paramCount}`;
            queryParams.push(type);
            paramCount++;
        }

        const allowedSortFields = ["asset_id", "name", "type", "serial_number", "status", "purchase_date", "value"];
        const verifiedSortBy = allowedSortFields.includes(sortBy) ? sortBy : "asset_id";
        const verifiedSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : "DESC";

        const countQueryStr = `SELECT COUNT(*) FROM (${queryStr}) AS count_tbl`;
        const countResult = await pool.query(countQueryStr, queryParams);
        const totalRecords = parseInt(countResult.rows[0].count);

        queryStr += ` ORDER BY a.${verifiedSortBy} ${verifiedSortOrder} LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        queryParams.push(parseInt(limit));
        queryParams.push(offset);

        const result = await pool.query(queryStr, queryParams);

        // Format names to match frontend expectation (assigned_to: 'Sarah Connor')
        const data = result.rows.map(row => {
            const assigned_to = row.first_name ? `${row.first_name} ${row.last_name}` : null;
            return {
                ...row,
                assigned_to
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
            SELECT a.*, e.first_name, e.last_name, e.employee_code 
            FROM assets a
            LEFT JOIN employees e ON a.assigned_to_id = e.employee_id
            WHERE a.asset_id = $1
        `, [id]);

        if (result.rows.length === 0) return null;

        const row = result.rows[0];
        row.assigned_to = row.first_name ? `${row.first_name} ${row.last_name}` : null;
        return row;
    }

    async create({ name, type, serial_number, purchase_date, value, status = "Available", assigned_to_id = null }) {
        const result = await pool.query(`
            INSERT INTO assets (name, type, serial_number, purchase_date, value, status, assigned_to_id, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
            RETURNING *
        `, [name, type, serial_number, purchase_date, value, status, assigned_to_id]);
        return result.rows[0];
    }

    async update(id, data) {
        const { name, type, serial_number, purchase_date, value, status, assigned_to_id } = data;

        const checkRes = await pool.query("SELECT * FROM assets WHERE asset_id=$1", [id]);
        if (checkRes.rows.length === 0) return null;
        const existing = checkRes.rows[0];

        const uName = name !== undefined ? name : existing.name;
        const uType = type !== undefined ? type : existing.type;
        const uSerial = serial_number !== undefined ? serial_number : existing.serial_number;
        const uPurchase = purchase_date !== undefined ? purchase_date : existing.purchase_date;
        const uValue = value !== undefined ? value : existing.value;
        const uStatus = status !== undefined ? status : existing.status;
        const uAssignedTo = assigned_to_id !== undefined ? assigned_to_id : existing.assigned_to_id;

        const result = await pool.query(`
            UPDATE assets 
            SET name = $1, type = $2, serial_number = $3, purchase_date = $4, value = $5, 
                status = $6, assigned_to_id = $7, updated_at = NOW()
            WHERE asset_id = $8
            RETURNING *
        `, [uName, uType, uSerial, uPurchase, uValue, uStatus, uAssignedTo, id]);

        return result.rows[0];
    }

    async allocate(assetId, employeeId) {
        const result = await pool.query(`
            UPDATE assets 
            SET status = 'Assigned', assigned_to_id = $1, updated_at = NOW()
            WHERE asset_id = $2
            RETURNING *
        `, [employeeId, assetId]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async deallocate(assetId) {
        const result = await pool.query(`
            UPDATE assets 
            SET status = 'Available', assigned_to_id = NULL, updated_at = NOW()
            WHERE asset_id = $1
            RETURNING *
        `, [assetId]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async delete(id) {
        const result = await pool.query("DELETE FROM assets WHERE asset_id = $1 RETURNING *", [id]);
        return result.rows.length > 0;
    }
}

module.exports = new AssetRepository();
