const pool = require("../config/db");

class SkillsRepository {
    async findAll() {
        const result = await pool.query(`
            SELECT es.employee_id, es.skill_id, es.proficiency, es.certification, 
                   s.skill_name, e.first_name, e.last_name, e.employee_code,
                   (e.first_name || ' ' || e.last_name) as employee_name,
                   (es.employee_id || '-' || es.skill_id) as id
            FROM employee_skills es
            JOIN skills s ON es.skill_id = s.skill_id
            JOIN employees e ON es.employee_id = e.employee_id
            ORDER BY e.employee_id DESC
        `);
        return result.rows;
    }

    async create({ employee_id, skill_name, proficiency, certification }) {
        // Find or create skill
        let skillRes = await pool.query("SELECT skill_id FROM skills WHERE LOWER(skill_name) = LOWER($1)", [skill_name.trim()]);
        let skillId;
        if (skillRes.rows.length === 0) {
            const insertRes = await pool.query("INSERT INTO skills (skill_name) VALUES ($1) RETURNING skill_id", [skill_name.trim()]);
            skillId = insertRes.rows[0].skill_id;
        } else {
            skillId = skillRes.rows[0].skill_id;
        }

        // Insert or update employee skill
        const existingRes = await pool.query("SELECT * FROM employee_skills WHERE employee_id = $1 AND skill_id = $2", [employee_id, skillId]);
        let result;
        if (existingRes.rows.length > 0) {
            result = await pool.query(`
                UPDATE employee_skills 
                SET proficiency = $1, certification = $2
                WHERE employee_id = $3 AND skill_id = $4
                RETURNING *
            `, [proficiency, certification, employee_id, skillId]);
        } else {
            result = await pool.query(`
                INSERT INTO employee_skills (employee_id, skill_id, proficiency, certification)
                VALUES ($1, $2, $3, $4)
                RETURNING *
            `, [employee_id, skillId, proficiency, certification]);
        }

        // Fetch employee names to return complete row
        const empRes = await pool.query("SELECT first_name, last_name, employee_code FROM employees WHERE employee_id = $1", [employee_id]);
        const employee = empRes.rows[0] || {};

        return {
            employee_id,
            skill_id: skillId,
            proficiency,
            certification,
            skill_name,
            first_name: employee.first_name,
            last_name: employee.last_name,
            employee_code: employee.employee_code,
            employee_name: `${employee.first_name || ''} ${employee.last_name || ''}`.trim(),
            id: `${employee_id}-${skillId}`
        };
    }

    async delete(employee_id, skill_id) {
        const result = await pool.query("DELETE FROM employee_skills WHERE employee_id = $1 AND skill_id = $2 RETURNING *", [employee_id, skill_id]);
        return result.rows.length > 0;
    }
}

module.exports = new SkillsRepository();
