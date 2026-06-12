const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Payroll API Endpoints", () => {
    let accessToken = "";
    const testEmail = `payroll-test-${Date.now()}@enterprise.com`;
    const employeeCode = `EMP-${Date.now().toString().slice(-6)}`;
    let employeeId = null;
    let payrollRecordId = null;

    beforeAll(async () => {
        // Register and login an admin user for testing payrolls
        await request(app)
            .post("/api/v1/auth/register")
            .send({
                name: "Payroll Admin",
                email: testEmail,
                password: "password123",
                role: "Admin"
            });

        const loginRes = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: testEmail,
                password: "password123"
            });

        accessToken = loginRes.body.token;

        // Insert a test active employee
        const empRes = await pool.query(
            `INSERT INTO employees (employee_code, first_name, last_name, email, phone, gender, joining_date, designation, salary, status)
             VALUES ($1, 'Test', 'Employee', $2, '1234567890', 'Male', NOW(), 'Software Developer', 5000, 'Active')
             RETURNING employee_id`,
            [employeeCode, `emp-${testEmail}`]
        );
        employeeId = empRes.rows[0].employee_id;
    });

    afterAll(async () => {
        // Clean up test database records
        await pool.query("DELETE FROM refresh_tokens WHERE user_id IN (SELECT id FROM users WHERE email = $1)", [testEmail]);
        await pool.query("DELETE FROM payrolls WHERE employee_id = $1", [employeeId]);
        await pool.query("DELETE FROM salary_structures WHERE employee_id = $1", [employeeId]);
        await pool.query("DELETE FROM employees WHERE employee_id = $1", [employeeId]);
        await pool.query("DELETE FROM users WHERE email = $1", [testEmail]);
    });

    it("should upsert a salary structure", async () => {
        const res = await request(app)
            .post("/api/v1/payroll/salary-structures")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                employee_id: employeeId,
                basic_salary: 3000,
                hra: 1000,
                allowances: 500,
                deductions: 200
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("success", true);
        expect(parseFloat(res.body.data.basic_salary)).toEqual(3000);
    });

    it("should fetch salary structures list", async () => {
        const res = await request(app)
            .get("/api/v1/payroll/salary-structures")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.data.some(s => s.employee_id === employeeId)).toBe(true);
    });

    it("should generate payroll runs drafts", async () => {
        const month = new Date().toISOString().slice(0, 7);
        const res = await request(app)
            .post("/api/v1/payroll/runs/generate")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ month });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("success", true);
    });

    it("should fetch payroll runs list", async () => {
        const month = new Date().toISOString().slice(0, 7);
        const res = await request(app)
            .get(`/api/v1/payroll/runs?month=${month}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body.data)).toBe(true);
        
        const record = res.body.data.find(p => p.employee_id === employeeId);
        expect(record).toBeDefined();
        payrollRecordId = record.id;
    });

    it("should update a payroll record", async () => {
        const res = await request(app)
            .put(`/api/v1/payroll/runs/${payrollRecordId}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                bonus: 100,
                incentives: 50,
                status: "Generated"
            });

        expect(res.statusCode).toEqual(200);
        expect(parseFloat(res.body.data.bonus)).toEqual(100);
        expect(parseFloat(res.body.data.incentives)).toEqual(50);
        // net_salary should be: 3000 (basic) + 1000 (hra) + 500 (allowance) + 100 (bonus) + 50 (incentives) - 200 (deduct) = 4450
        expect(parseFloat(res.body.data.net_salary)).toEqual(4450);
    });

    it("should fetch payroll dashboard summary", async () => {
        const res = await request(app)
            .get("/api/v1/payroll/summary")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("success", true);
        expect(res.body.data).toHaveProperty("summary");
    });
});
