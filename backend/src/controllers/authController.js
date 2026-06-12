const userService = require("../services/userService");
const auditLogService = require("../services/auditLogService");

exports.register = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;
        const user = await userService.register({ name, email, password, role });
        
        await auditLogService.logAction({
            action: "USER_REGISTER",
            details: `User registered: ${email}`,
            ip_address: req.ip
        });

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user
        });
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await userService.login({ 
            email, 
            password, 
            ipAddress: req.ip, 
            userAgent: req.headers["user-agent"] 
        });

        await auditLogService.logAction({
            user_id: result.user.id,
            action: "USER_LOGIN_SUCCESS",
            details: `User logged in: ${email}`,
            ip_address: req.ip
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            ...result
        });
    } catch (error) {
        // Log login failure
        try {
            await auditLogService.logAction({
                action: "USER_LOGIN_FAILURE",
                details: `Failed login attempt: ${req.body.email || 'unknown'}`,
                ip_address: req.ip
            });
        } catch (logErr) {
            console.error("Audit log failed for failed login:", logErr.message);
        }
        next(error);
    }
};

exports.refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            const error = new Error("Refresh token is required");
            error.statusCode = 400;
            return next(error);
        }

        const result = await userService.refreshToken(refreshToken);
        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

exports.logout = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (refreshToken) {
            await userService.logout(refreshToken);
        }

        if (req.user) {
            await auditLogService.logAction({
                user_id: req.user.id,
                action: "USER_LOGOUT",
                details: `User logged out: ${req.user.email}`,
                ip_address: req.ip
            });
        }

        res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    } catch (error) {
        next(error);
    }
};

exports.me = async (req, res, next) => {
    try {
        const user = await userService.getUserProfile(req.user.id);
        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        next(error);
    }
};
