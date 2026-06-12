const pool = require("../config/db");

class SettingsRepository {
    async findOrgSettings() {
        const result = await pool.query("SELECT * FROM organization_settings WHERE id = 1");
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async updateOrgSettings({ org_name, org_logo, time_zone, currency, date_format, language, backup_frequency, export_format }) {
        const existing = await this.findOrgSettings();
        if (!existing) return null;

        const uName = org_name !== undefined ? org_name : existing.org_name;
        const uLogo = org_logo !== undefined ? org_logo : existing.org_logo;
        const uTz = time_zone !== undefined ? time_zone : existing.time_zone;
        const uCur = currency !== undefined ? currency : existing.currency;
        const uDf = date_format !== undefined ? date_format : existing.date_format;
        const uLang = language !== undefined ? language : existing.language;
        const uBf = backup_frequency !== undefined ? backup_frequency : existing.backup_frequency;
        const uEf = export_format !== undefined ? export_format : existing.export_format;

        const result = await pool.query(`
            UPDATE organization_settings
            SET org_name = $1, org_logo = $2, time_zone = $3, currency = $4, date_format = $5,
                language = $6, backup_frequency = $7, export_format = $8, updated_at = NOW()
            WHERE id = 1
            RETURNING *
        `, [uName, uLogo, uTz, uCur, uDf, uLang, uBf, uEf]);

        return result.rows[0];
    }

    async findUserSettings(userId) {
        const result = await pool.query("SELECT * FROM user_settings WHERE user_id = $1", [userId]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    async updateUserSettings(userId, { theme, notification_preferences, table_density, default_dashboard_view }) {
        const existing = await this.findUserSettings(userId);
        let result;
        if (existing) {
            const uTheme = theme !== undefined ? theme : existing.theme;
            const uNotif = notification_preferences !== undefined ? JSON.stringify(notification_preferences) : existing.notification_preferences;
            const uDensity = table_density !== undefined ? table_density : existing.table_density;
            const uView = default_dashboard_view !== undefined ? default_dashboard_view : existing.default_dashboard_view;

            result = await pool.query(`
                UPDATE user_settings
                SET theme = $1, notification_preferences = $2, table_density = $3, default_dashboard_view = $4, updated_at = NOW()
                WHERE user_id = $5
                RETURNING *
            `, [uTheme, uNotif, uDensity, uView, userId]);
        } else {
            result = await pool.query(`
                INSERT INTO user_settings (user_id, theme, notification_preferences, table_density, default_dashboard_view)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *
            `, [userId, theme || 'system', JSON.stringify(notification_preferences || {email: true, push: true, digest: false}), table_density || 'normal', default_dashboard_view || 'standard']);
        }
        return result.rows[0];
    }

    async findActiveSessions(userId) {
        const result = await pool.query(`
            SELECT id, created_at, ip_address, user_agent 
            FROM refresh_tokens 
            WHERE user_id = $1
            ORDER BY created_at DESC
        `, [userId]);
        return result.rows;
    }

    async deleteSession(userId, sessionId) {
        const result = await pool.query("DELETE FROM refresh_tokens WHERE id = $1 AND user_id = $2 RETURNING *", [sessionId, userId]);
        return result.rows.length > 0;
    }

    async findLoginHistory(userId) {
        const result = await pool.query(`
            SELECT log_id as id, action, details, created_at as timestamp, ip_address 
            FROM audit_logs 
            WHERE user_id = $1 AND action IN ('USER_LOGIN_SUCCESS', 'USER_LOGIN_FAILURE')
            ORDER BY created_at DESC 
            LIMIT 50
        `, [userId]);
        return result.rows;
    }
}

module.exports = new SettingsRepository();
