const settingsRepository = require("../repositories/settingsRepository");
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const auditLogService = require("../services/auditLogService");

exports.getOrgSettings = async (req, res, next) => {
    try {
        let settings = await settingsRepository.findOrgSettings();
        if (!settings) {
            // Seed a fallback if needed
            await pool.query("INSERT INTO organization_settings (id, org_name) VALUES (1, 'Enterprise EAMS') ON CONFLICT DO NOTHING");
            settings = await settingsRepository.findOrgSettings();
        }
        res.status(200).json(settings);
    } catch (error) {
        next(error);
    }
};

exports.updateOrgSettings = async (req, res, next) => {
    try {
        if (req.user.role !== "Admin") {
            const err = new Error("Access Denied: Admin role required");
            err.statusCode = 403;
            throw err;
        }

        const settings = await settingsRepository.updateOrgSettings(req.body);

        await auditLogService.logAction({
            user_id: req.user.id,
            action: "ORG_SETTINGS_UPDATE",
            details: "Updated organization settings parameters",
            ip_address: req.ip
        });

        res.status(200).json({
            message: "Organization settings updated",
            settings
        });
    } catch (error) {
        next(error);
    }
};

exports.getUserSettings = async (req, res, next) => {
    try {
        const userId = req.user.id;
        let settings = await settingsRepository.findUserSettings(userId);
        if (!settings) {
            settings = await settingsRepository.updateUserSettings(userId, {
                theme: "system",
                notification_preferences: { email: true, push: true, digest: false },
                table_density: "normal",
                default_dashboard_view: "standard"
            });
        }
        res.status(200).json(settings);
    } catch (error) {
        next(error);
    }
};

exports.updateUserSettings = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const settings = await settingsRepository.updateUserSettings(userId, req.body);
        res.status(200).json({
            message: "User preferences updated",
            settings
        });
    } catch (error) {
        next(error);
    }
};

exports.changePassword = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            const err = new Error("Both current and new passwords are required");
            err.statusCode = 400;
            throw err;
        }

        // Fetch user from DB
        const userRes = await pool.query("SELECT * FROM users WHERE id = $1", [userId]);
        if (userRes.rows.length === 0) {
            const err = new Error("User not found");
            err.statusCode = 404;
            throw err;
        }
        const user = userRes.rows[0];

        // Match bcrypt
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            const err = new Error("Current password is incorrect");
            err.statusCode = 400;
            throw err;
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashedPassword, userId]);

        await auditLogService.logAction({
            user_id: userId,
            action: "SECURITY_CHANGE_PASSWORD",
            details: "User changed account password",
            ip_address: req.ip
        });

        res.status(200).json({
            success: true,
            message: "Password updated successfully"
        });
    } catch (error) {
        next(error);
    }
};

exports.getActiveSessions = async (req, res, next) => {
    try {
        const sessions = await settingsRepository.findActiveSessions(req.user.id);
        res.status(200).json(sessions);
    } catch (error) {
        next(error);
    }
};

exports.deleteSession = async (req, res, next) => {
    try {
        const { id } = req.params;
        const success = await settingsRepository.deleteSession(req.user.id, parseInt(id));

        if (success) {
            await auditLogService.logAction({
                user_id: req.user.id,
                action: "SECURITY_SESSION_REVOKE",
                details: `Revoked active login session refresh token ID: ${id}`,
                ip_address: req.ip
            });
        }

        res.status(200).json({
            success,
            message: success ? "Session terminated" : "Session not found"
        });
    } catch (error) {
        next(error);
    }
};

exports.getLoginHistory = async (req, res, next) => {
    try {
        const history = await settingsRepository.findLoginHistory(req.user.id);
        res.status(200).json(history);
    } catch (error) {
        next(error);
    }
};

exports.exportData = async (req, res, next) => {
    try {
        if (req.user.role !== "Admin") {
            const err = new Error("Access Denied");
            err.statusCode = 403;
            throw err;
        }

        // Export data dump of key tables
        const employees = await pool.query("SELECT * FROM employees");
        const assets = await pool.query("SELECT * FROM assets");
        const departments = await pool.query("SELECT * FROM departments");
        const leaves = await pool.query("SELECT * FROM leaves");
        const skills = await pool.query("SELECT * FROM skills");
        const employee_skills = await pool.query("SELECT * FROM employee_skills");

        const exportDump = {
            export_version: "1.0",
            exported_at: new Date().toISOString(),
            data: {
                employees: employees.rows,
                assets: assets.rows,
                departments: departments.rows,
                leaves: leaves.rows,
                skills: skills.rows,
                employee_skills: employee_skills.rows
            }
        };

        await auditLogService.logAction({
            user_id: req.user.id,
            action: "APP_EXPORT_DATA",
            details: "Manual system data backup exported",
            ip_address: req.ip
        });

        res.setHeader("Content-Disposition", "attachment; filename=eams-export.json");
        res.status(200).json(exportDump);
    } catch (error) {
        next(error);
    }
};

exports.importData = async (req, res, next) => {
    try {
        if (req.user.role !== "Admin") {
            const err = new Error("Access Denied");
            err.statusCode = 403;
            throw err;
        }

        const { data } = req.body;
        if (!data) {
            const err = new Error("Missing import data payload");
            err.statusCode = 400;
            throw err;
        }

        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            
            // Clean/Upsert departments
            if (data.departments) {
                for (const d of data.departments) {
                    await client.query(`
                        INSERT INTO departments (department_id, department_name, description, code, head, location)
                        VALUES ($1, $2, $3, $4, $5, $6)
                        ON CONFLICT (department_id) DO UPDATE 
                        SET department_name = EXCLUDED.department_name, description = EXCLUDED.description,
                            code = EXCLUDED.code, head = EXCLUDED.head, location = EXCLUDED.location
                    `, [d.department_id, d.department_name, d.description, d.code, d.head, d.location]);
                }
            }

            // Upsert employees
            if (data.employees) {
                for (const e of data.employees) {
                    await client.query(`
                        INSERT INTO employees (employee_id, employee_code, first_name, last_name, email, phone, gender, joining_date, designation, salary, status)
                        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                        ON CONFLICT (employee_id) DO UPDATE 
                        SET employee_code = EXCLUDED.employee_code, first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name,
                            email = EXCLUDED.email, phone = EXCLUDED.phone, gender = EXCLUDED.gender, joining_date = EXCLUDED.joining_date,
                            designation = EXCLUDED.designation, salary = EXCLUDED.salary, status = EXCLUDED.status
                    `, [e.employee_id, e.employee_code, e.first_name, e.last_name, e.email, e.phone, e.gender, e.joining_date, e.designation, e.salary, e.status]);
                }
            }

            // Commit
            await client.query("COMMIT");
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }

        await auditLogService.logAction({
            user_id: req.user.id,
            action: "APP_IMPORT_DATA",
            details: "Manual system data backup imported",
            ip_address: req.ip
        });

        res.status(200).json({
            success: true,
            message: "System data backup imported successfully"
        });
    } catch (error) {
        next(error);
    }
};
