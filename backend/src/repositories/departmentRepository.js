const pool = require("../config/db");

class DepartmentRepository {
    async findAll() {
        const result = await pool.query("SELECT * FROM departments ORDER BY department_id ASC");
        return result.rows;
    }

    async findById(id) {
        const result = await pool.query("SELECT * FROM departments WHERE department_id = $1", [id]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async create({ department_name, description, code, head, location }) {
        const result = await pool.query(`
            INSERT INTO departments (department_name, description, code, head, location, created_at)
            VALUES ($1, $2, $3, $4, $5, NOW())
            RETURNING *
        `, [department_name, description, code, head, location]);
        return result.rows[0];
    }

    async update(id, { department_name, description, code, head, location }) {
        const check = await this.findById(id);
        if (!check) return null;

        const uName = department_name !== undefined ? department_name : check.department_name;
        const uDesc = description !== undefined ? description : check.description;
        const uCode = code !== undefined ? code : check.code;
        const uHead = head !== undefined ? head : check.head;
        const uLoc = location !== undefined ? location : check.location;

        const result = await pool.query(`
            UPDATE departments
            SET department_name = $1, description = $2, code = $3, head = $4, location = $5
            WHERE department_id = $6
            RETURNING *
        `, [uName, uDesc, uCode, uHead, uLoc, id]);

        return result.rows[0];
    }

    async delete(id) {
        const result = await pool.query("DELETE FROM departments WHERE department_id = $1 RETURNING *", [id]);
        return result.rows.length > 0;
    }
}

module.exports = new DepartmentRepository();
