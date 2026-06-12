const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userRepository = require("../repositories/userRepository");

class UserService {
    async register({ name, email, password, role = "Employee" }) {
        const existing = await userRepository.findByEmail(email);
        if (existing) {
            const error = new Error("Email already registered");
            error.statusCode = 400;
            throw error;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await userRepository.create({
            name,
            email,
            password: hashedPassword,
            role,
            verified: true // auto verify for local setup
        });

        return user;
    }

    async login({ email, password, ipAddress = null, userAgent = null }) {
        const user = await userRepository.findByEmail(email);
        if (!user) {
            const error = new Error("Invalid email or password");
            error.statusCode = 401;
            throw error;
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            const error = new Error("Invalid email or password");
            error.statusCode = 401;
            throw error;
        }

        // Generate tokens
        const payload = { id: user.id, email: user.email, role: user.role, name: user.name };
        const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });
        const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET || "refresh_secret_key", { expiresIn: "7d" });

        // Save refresh token to db
        await userRepository.saveRefreshToken(user.id, refreshToken, ipAddress, userAgent);

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                verified: user.verified
            },
            token: accessToken,
            refreshToken
        };
    }

    async refreshToken(token) {
        const storedToken = await userRepository.findRefreshToken(token);
        if (!storedToken) {
            const error = new Error("Invalid refresh token");
            error.statusCode = 401;
            throw error;
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || "refresh_secret_key");
            const user = await userRepository.findById(decoded.id);
            if (!user) {
                const error = new Error("User not found");
                error.statusCode = 401;
                throw error;
            }

            const payload = { id: user.id, email: user.email, role: user.role, name: user.name };
            const newAccessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });

            return {
                token: newAccessToken
            };
        } catch (err) {
            // Delete invalid token
            await userRepository.deleteRefreshToken(token);
            const error = new Error("Token expired or invalid");
            error.statusCode = 401;
            throw error;
        }
    }

    async logout(token) {
        await userRepository.deleteRefreshToken(token);
    }

    async getUserProfile(id) {
        const user = await userRepository.findById(id);
        if (!user) {
            const error = new Error("User not found");
            error.statusCode = 404;
            throw error;
        }
        return user;
    }
}

module.exports = new UserService();
