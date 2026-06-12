const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Settings API Endpoints", () => {
    let accessToken = "";
    const testEmail = `settings-test-${Date.now()}@enterprise.com`;

    beforeAll(async () => {
        // Register and login an admin user for test
        await request(app)
            .post("/api/v1/auth/register")
            .send({
                name: "Admin Tester",
                email: testEmail,
                password: "password123",
                role: "Admin"
            });

        const res = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: testEmail,
                password: "password123"
            });

        accessToken = res.body.token;
    });

    afterAll(async () => {
        // Clean up test database records
        await pool.query("DELETE FROM refresh_tokens WHERE user_id IN (SELECT id FROM users WHERE email = $1)", [testEmail]);
        await pool.query("DELETE FROM user_settings WHERE user_id IN (SELECT id FROM users WHERE email = $1)", [testEmail]);
        await pool.query("DELETE FROM users WHERE email = $1", [testEmail]);
    });

    it("should fetch user settings", async () => {
        const res = await request(app)
            .get("/api/v1/settings/user")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("theme");
    });

    it("should update user settings", async () => {
        const res = await request(app)
            .put("/api/v1/settings/user")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                theme: "dark",
                table_density: "compact"
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.settings).toHaveProperty("theme", "dark");
        expect(res.body.settings).toHaveProperty("table_density", "compact");
    });

    it("should fetch organization settings", async () => {
        const res = await request(app)
            .get("/api/v1/settings/organization")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("org_name");
    });

    it("should update organization settings", async () => {
        const res = await request(app)
            .put("/api/v1/settings/organization")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                org_name: "Test Org EAMS"
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.settings).toHaveProperty("org_name", "Test Org EAMS");
    });

    it("should fetch active sessions list", async () => {
        const res = await request(app)
            .get("/api/v1/settings/sessions")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it("should fetch login activity records", async () => {
        const res = await request(app)
            .get("/api/v1/settings/login-activity")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});
