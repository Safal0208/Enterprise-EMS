const pool = require("../config/db");

class UserRepository {
    async findById(id) {
        const result = await pool.query("SELECT id, name, email, role, verified, created_at FROM users WHERE id = $1", [id]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async findByEmail(email) {
        const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async create({ name, email, password, role = "Employee", verified = false }) {
        const result = await pool.query(`
            INSERT INTO users (name, email, password, role, verified, created_at)
            VALUES ($1, $2, $3, $4, $5, NOW())
            RETURNING id, name, email, role, verified, created_at
        `, [name, email, password, role, verified]);
        return result.rows[0];
    }

    async updateVerifiedStatus(id, status) {
        const result = await pool.query(`
            UPDATE users SET verified = $1 WHERE id = $2
            RETURNING id, name, email, role, verified, created_at
        `, [status, id]);
        return result.rows[0];
    }

    // Refresh token helpers
    async saveRefreshToken(userId, token, ipAddress = null, userAgent = null) {
        // Delete existing refresh tokens for this user first
        await pool.query("DELETE FROM refresh_tokens WHERE user_id = $1", [userId]);
        await pool.query(`
            INSERT INTO refresh_tokens (user_id, token, ip_address, user_agent, created_at)
            VALUES ($1, $2, $3, $4, NOW())
        `, [userId, token, ipAddress, userAgent]);
    }

    async findRefreshToken(token) {
        const result = await pool.query("SELECT * FROM refresh_tokens WHERE token = $1", [token]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async deleteRefreshToken(token) {
        await pool.query("DELETE FROM refresh_tokens WHERE token = $1", [token]);
    }
}

module.exports = new UserRepository();
