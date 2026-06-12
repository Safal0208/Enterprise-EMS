const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Leave API Endpoints", () => {
    let accessToken = "";
    let testLeaveId = null;

    beforeAll(async () => {
        // Login as admin
        const res = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: "admin@enterprise.com",
                password: "admin123"
            });
        accessToken = res.body.token;
    });

    afterAll(async () => {
        if (testLeaveId) {
            await pool.query("DELETE FROM leaves WHERE leave_id = $1", [testLeaveId]);
        }
    });

    it("should submit a leave request successfully", async () => {
        const res = await request(app)
            .post("/api/v1/leaves/apply")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                employee_id: 1,
                leave_type: "Casual Leave",
                start_date: "2026-08-01",
                end_date: "2026-08-05",
                reason: "Vacation unit test"
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body.leave).toHaveProperty("leave_type", "Casual Leave");
        testLeaveId = res.body.leave.leave_id;
    });

    it("should fetch leaves list", async () => {
        const res = await request(app)
            .get("/api/v1/leaves")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("data");
    });

    it("should approve the leave request", async () => {
        const res = await request(app)
            .put(`/api/v1/leaves/${testLeaveId}/status`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                status: "Approved",
                comments: "Have fun!"
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.leave).toHaveProperty("status", "Approved");
    });
});
