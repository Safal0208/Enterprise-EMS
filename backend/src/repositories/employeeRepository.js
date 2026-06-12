const pool = require("../config/db");

class EmployeeRepository {
    async findAll({ page = 1, limit = 10, search = "", department_id = "", status = "", sortBy = "employee_id", sortOrder = "DESC" }) {
        const offset = (page - 1) * limit;
        const queryParams = [];
        let queryStr = `
            SELECT e.*, d.department_name 
            FROM employees e
            LEFT JOIN departments d ON e.department_id = d.department_id
            WHERE 1=1
        `;

        let paramCount = 1;

        if (search) {
            queryStr += ` AND (
                e.first_name ILIKE $${paramCount} OR 
                e.last_name ILIKE $${paramCount} OR 
                e.email ILIKE $${paramCount} OR 
                e.employee_code ILIKE $${paramCount}
            )`;
            queryParams.push(`%${search}%`);
            paramCount++;
        }

        if (department_id) {
            queryStr += ` AND e.department_id = $${paramCount}`;
            queryParams.push(parseInt(department_id));
            paramCount++;
        }

        if (status) {
            queryStr += ` AND e.status = $${paramCount}`;
            queryParams.push(status);
            paramCount++;
        }

        // Validate allowed sort fields to prevent SQL injection
        const allowedSortFields = ["employee_id", "employee_code", "first_name", "last_name", "email", "joining_date", "designation", "salary", "status"];
        const verifiedSortBy = allowedSortFields.includes(sortBy) ? sortBy : "employee_id";
        const verifiedSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : "DESC";

        // Count query before applying limit and offset
        const countQueryStr = `SELECT COUNT(*) FROM (${queryStr}) AS count_tbl`;
        const countResult = await pool.query(countQueryStr, queryParams);
        const totalRecords = parseInt(countResult.rows[0].count);

        // Fetch paginated rows
        queryStr += ` ORDER BY e.${verifiedSortBy} ${verifiedSortOrder} LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        queryParams.push(parseInt(limit));
        queryParams.push(offset);

        const result = await pool.query(queryStr, queryParams);

        // Fetch skills for these employees and append them
        const employeeIds = result.rows.map(emp => emp.employee_id);
        let skillsMap = {};
        if (employeeIds.length > 0) {
            const skillsResult = await pool.query(`
                SELECT es.employee_id, s.skill_id, s.skill_name 
                FROM employee_skills es
                JOIN skills s ON es.skill_id = s.skill_id
                WHERE es.employee_id = ANY($1::int[])
            `, [employeeIds]);
            
            skillsResult.rows.forEach(row => {
                if (!skillsMap[row.employee_id]) {
                    skillsMap[row.employee_id] = [];
                }
                skillsMap[row.employee_id].push({ skill_id: row.skill_id, skill_name: row.skill_name });
            });
        }

        const data = result.rows.map(emp => ({
            ...emp,
            skills: skillsMap[emp.employee_id] || []
        }));

        const totalPages = Math.ceil(totalRecords / limit);

        return {
            data,
            currentPage: parseInt(page),
            totalPages,
            totalRecords
        };
    }

    async findById(id) {
        const employeeResult = await pool.query(`
            SELECT e.*, d.department_name 
            FROM employees e
            LEFT JOIN departments d ON e.department_id = d.department_id
            WHERE e.employee_id = $1
        `, [id]);

        if (employeeResult.rows.length === 0) {
            return null;
        }

        const employee = employeeResult.rows[0];

        // Fetch skills
        const skillsResult = await pool.query(`
            SELECT s.skill_id, s.skill_name 
            FROM employee_skills es
            JOIN skills s ON es.skill_id = s.skill_id
            WHERE es.employee_id = $1
        `, [id]);

        employee.skills = skillsResult.rows;
        return employee;
    }

    async create(data) {
        const {
            employee_code,
            first_name,
            last_name,
            email,
            phone,
            gender,
            joining_date,
            designation,
            salary,
            department_id,
            status = "Active",
            skills = [] // array of skill_ids
        } = data;

        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const res = await client.query(`
                INSERT INTO employees (
                    employee_code, first_name, last_name, email, phone, gender, 
                    joining_date, designation, salary, department_id, status, created_at, updated_at
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
                RETURNING *
            `, [employee_code, first_name, last_name, email, phone, gender, joining_date, designation, salary, department_id, status]);

            const employee = res.rows[0];

            if (skills && skills.length > 0) {
                for (const skillId of skills) {
                    await client.query(`
                        INSERT INTO employee_skills (employee_id, skill_id)
                        VALUES ($1, $2)
                    `, [employee.employee_id, skillId]);
                }
            }

            await client.query("COMMIT");
            return employee;
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }
    }

    async update(id, data) {
        const {
            first_name,
            last_name,
            email,
            phone,
            gender,
            designation,
            salary,
            department_id,
            status,
            skills // array of skill_ids
        } = data;

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Fetch original in case columns are missing
            const checkRes = await client.query("SELECT * FROM employees WHERE employee_id=$1", [id]);
            if (checkRes.rows.length === 0) {
                await client.query("COMMIT");
                return null;
            }

            const existing = checkRes.rows[0];

            const updatedFirstName = first_name !== undefined ? first_name : existing.first_name;
            const updatedLastName = last_name !== undefined ? last_name : existing.last_name;
            const updatedEmail = email !== undefined ? email : existing.email;
            const updatedPhone = phone !== undefined ? phone : existing.phone;
            const updatedGender = gender !== undefined ? gender : existing.gender;
            const updatedDesignation = designation !== undefined ? designation : existing.designation;
            const updatedSalary = salary !== undefined ? salary : existing.salary;
            const updatedDeptId = department_id !== undefined ? department_id : existing.department_id;
            const updatedStatus = status !== undefined ? status : existing.status;

            const res = await client.query(`
                UPDATE employees 
                SET first_name = $1, last_name = $2, email = $3, phone = $4, gender = $5,
                    designation = $6, salary = $7, department_id = $8, status = $9, updated_at = NOW()
                WHERE employee_id = $10
                RETURNING *
            `, [updatedFirstName, updatedLastName, updatedEmail, updatedPhone, updatedGender,
                updatedDesignation, updatedSalary, updatedDeptId, updatedStatus, id]);

            const employee = res.rows[0];

            if (skills !== undefined) {
                // Remove existing skills
                await client.query("DELETE FROM employee_skills WHERE employee_id = $1", [id]);
                // Insert new ones
                if (skills.length > 0) {
                    for (const skillId of skills) {
                        await client.query(`
                            INSERT INTO employee_skills (employee_id, skill_id)
                            VALUES ($1, $2)
                        `, [id, skillId]);
                    }
                }
            }

            await client.query("COMMIT");
            return employee;
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }
    }

    async delete(id) {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            await client.query("DELETE FROM employee_skills WHERE employee_id = $1", [id]);
            const res = await client.query("DELETE FROM employees WHERE employee_id = $1 RETURNING *", [id]);
            await client.query("COMMIT");
            return res.rows.length > 0;
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }
    }
}

module.exports = new EmployeeRepository();
