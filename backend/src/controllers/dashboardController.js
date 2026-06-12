const pool = require("../config/db");

exports.getStats = async (req, res, next) => {
    try {
        // 1. Core Metrics
        const empCountRes = await pool.query("SELECT COUNT(*)::int FROM employees WHERE status = 'Active'");
        const assetCountRes = await pool.query("SELECT COUNT(*)::int FROM assets");
        const pendingLeavesRes = await pool.query("SELECT COUNT(*)::int FROM leaves WHERE status = 'Pending'");
        const failedLoginsRes = await pool.query("SELECT COUNT(*)::int FROM audit_logs WHERE action = 'USER_LOGIN_FAILURE'");
        
        const totalEmployees = empCountRes.rows[0].count;
        const totalAssets = assetCountRes.rows[0].count;
        const pendingLeaves = pendingLeavesRes.rows[0].count;
        const failedLogins = failedLoginsRes.rows[0].count;
        const apiRequests = global.apiRequestsCount || 0;

        // 2. Department-wise count
        const deptDistributionRes = await pool.query(`
            SELECT d.department_name as name, COUNT(e.employee_id)::int as value
            FROM departments d
            LEFT JOIN employees e ON d.department_id = e.department_id
            GROUP BY d.department_name
        `);

        // 3. Asset allocation status
        const assetStatusRes = await pool.query(`
            SELECT status as name, COUNT(*)::int as value
            FROM assets
            GROUP BY status
        `);

        // 4. Leave status summaries
        const leaveSummaryRes = await pool.query("SELECT * FROM leave_summary_view");

        // 5. Recent Audit Logs
        const recentLogsRes = await pool.query(`
            SELECT a.*, u.name as user_name 
            FROM audit_logs a
            LEFT JOIN users u ON a.user_id = u.id
            ORDER BY a.created_at DESC 
            LIMIT 5
        `);

        const statsData = {
            metrics: {
                totalEmployees,
                totalAssets,
                pendingLeaves,
                failedLogins,
                apiRequests,
                dbStatus: "Connected"
            },
            departmentDistribution: deptDistributionRes.rows,
            assetStatusDistribution: assetStatusRes.rows,
            leaveStatusSummary: leaveSummaryRes.rows,
            recentLogs: recentLogsRes.rows
        };

        res.status(200).json({
            success: true,
            cached: false,
            data: statsData
        });
    } catch (error) {
        next(error);
    }
};

exports.invalidateCache = (req, res, next) => {
    res.status(200).json({
        success: true,
        message: "Dashboard stats cache invalidated"
    });
};
