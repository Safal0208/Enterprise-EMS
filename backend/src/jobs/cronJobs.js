const cron = require("node-cron");
const fs = require("fs");
const path = require("path");
const pool = require("../config/db");
const notificationRepository = require("../repositories/notificationRepository");
const { logger } = require("../utils/logger");

// 1. Daily Leave Report Job (every day at midnight)
cron.schedule("0 0 * * *", async () => {
    try {
        logger.info("Cron: Running Daily Leave Report Job...");
        const result = await pool.query(`
            SELECT l.*, e.first_name, e.last_name 
            FROM leaves l 
            JOIN employees e ON l.employee_id = e.employee_id
            WHERE l.status = 'Pending' OR (l.start_date <= CURRENT_DATE AND l.end_date >= CURRENT_DATE)
        `);
        
        const reportPath = path.join(__dirname, "../logs/daily_leave_report.json");
        fs.writeFileSync(reportPath, JSON.stringify(result.rows, null, 2));
        logger.info(`Cron: Daily Leave Report written to ${reportPath}`);
    } catch (err) {
        logger.error(`Cron: Daily Leave Report failed: ${err.message}`);
    }
});

// 2. Notification Cleanup Job (every day at 1:00 AM)
cron.schedule("0 1 * * *", async () => {
    try {
        logger.info("Cron: Running Notification Cleanup Job...");
        const cleanedCount = await notificationRepository.cleanOldNotifications(30);
        logger.info(`Cron: Cleaned up ${cleanedCount} notifications older than 30 days.`);
    } catch (err) {
        logger.error(`Cron: Notification Cleanup failed: ${err.message}`);
    }
});

// 3. Database Backup Job (every day at 2:00 AM)
cron.schedule("0 2 * * *", async () => {
    try {
        logger.info("Cron: Running Database Backup Job...");
        const tables = ['users', 'refresh_tokens', 'departments', 'employees', 'employee_skills', 'skills', 'assets', 'leaves', 'notifications', 'audit_logs'];
        const backupData = {};

        for (const t of tables) {
            const result = await pool.query(`SELECT * FROM ${t}`);
            backupData[t] = result.rows;
        }

        const backupDir = path.join(__dirname, "../backups");
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const backupPath = path.join(backupDir, `backup-${timestamp}.json`);
        fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2));

        logger.info(`Cron: Database backup successfully created at ${backupPath}`);
    } catch (err) {
        logger.error(`Cron: Database backup failed: ${err.message}`);
    }
});

logger.info("Background Cron Jobs scheduled successfully.");
