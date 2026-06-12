const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Auth API Endpoints", () => {
    let accessToken = "";
    let refreshToken = "";
    const testEmail = `test-${Date.now()}@enterprise.com`;

    afterAll(async () => {
        // Clean up test users
        await pool.query("DELETE FROM refresh_tokens WHERE user_id IN (SELECT id FROM users WHERE email = $1)", [testEmail]);
        await pool.query("DELETE FROM users WHERE email = $1", [testEmail]);
    });

    it("should register a new user successfully", async () => {
        const res = await request(app)
            .post("/api/v1/auth/register")
            .send({
                name: "Test Tester",
                email: testEmail,
                password: "password123",
                role: "Employee"
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty("success", true);
        expect(res.body.user).toHaveProperty("email", testEmail);
    });

    it("should login the registered user", async () => {
        const res = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: testEmail,
                password: "password123"
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("success", true);
        expect(res.body).toHaveProperty("token");
        expect(res.body).toHaveProperty("refreshToken");

        accessToken = res.body.token;
        refreshToken = res.body.refreshToken;
    });

    it("should return the logged in user profile", async () => {
        const res = await request(app)
            .get("/api/v1/auth/me")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("success", true);
        expect(res.body.user).toHaveProperty("email", testEmail);
    });

    it("should fail validation on invalid register email", async () => {
        const res = await request(app)
            .post("/api/v1/auth/register")
            .send({
                name: "Bad Email",
                email: "invalid-email",
                password: "pass",
                role: "Employee"
            });

        expect(res.statusCode).toEqual(422);
    });
});
