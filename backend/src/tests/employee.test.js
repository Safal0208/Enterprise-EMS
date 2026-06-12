const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Employee API Endpoints", () => {
    let accessToken = "";
    let testEmployeeId = null;
    const testEmail = `employee-${Date.now()}@enterprise.com`;

    beforeAll(async () => {
        // Login as admin to get token
        const res = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: "admin@enterprise.com",
                password: "admin123"
            });
        accessToken = res.body.token;
    });

    afterAll(async () => {
        if (testEmployeeId) {
            await pool.query("DELETE FROM employee_skills WHERE employee_id = $1", [testEmployeeId]);
            await pool.query("DELETE FROM employees WHERE employee_id = $1", [testEmployeeId]);
        }
    });

    it("should create a new employee", async () => {
        const res = await request(app)
            .post("/api/v1/employees")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                employee_code: `EMP-${Date.now().toString().slice(-4)}`,
                first_name: "Test",
                last_name: "Employee",
                email: testEmail,
                phone: "+1 555-1234",
                gender: "Male",
                joining_date: "2026-06-01",
                designation: "Software Engineer",
                salary: 75000,
                department_id: 1,
                skills: [1, 2]
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body.employee).toHaveProperty("email", testEmail);
        testEmployeeId = res.body.employee.employee_id;
    });

    it("should fetch list of employees", async () => {
        const res = await request(app)
            .get("/api/v1/employees")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("data");
        expect(res.body.data.length).toBeGreaterThan(0);
    });

    it("should fetch an employee by id", async () => {
        const res = await request(app)
            .get(`/api/v1/employees/${testEmployeeId}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("employee_id", testEmployeeId);
    });

    it("should update an employee", async () => {
        const res = await request(app)
            .put(`/api/v1/employees/${testEmployeeId}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                first_name: "UpdatedFirst",
                salary: 80000
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.employee).toHaveProperty("first_name", "UpdatedFirst");
    });
});
