const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Asset API Endpoints", () => {
    let accessToken = "";
    let testAssetId = null;
    const testSerialNumber = `SN-TEST-${Date.now()}`;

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
        if (testAssetId) {
            await pool.query("DELETE FROM assets WHERE asset_id = $1", [testAssetId]);
        }
    });

    it("should create a new asset", async () => {
        const res = await request(app)
            .post("/api/v1/assets")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                name: "Test Asset Unit",
                type: "Laptop",
                serial_number: testSerialNumber,
                purchase_date: "2026-01-01",
                value: 1200,
                status: "Available"
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body.asset).toHaveProperty("serial_number", testSerialNumber);
        testAssetId = res.body.asset.asset_id;
    });

    it("should fetch assets list", async () => {
        const res = await request(app)
            .get("/api/v1/assets")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty("data");
    });

    it("should allocate asset to employee 1", async () => {
        const res = await request(app)
            .post("/api/v1/assets/allocate")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                assetId: testAssetId,
                employeeId: 1
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.asset).toHaveProperty("status", "Assigned");
        expect(res.body.asset).toHaveProperty("assigned_to_id", 1);
    });

    it("should deallocate the asset", async () => {
        const res = await request(app)
            .post("/api/v1/assets/deallocate")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                assetId: testAssetId
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.asset).toHaveProperty("status", "Available");
        expect(res.body.asset.assigned_to_id).toBeNull();
    });
});
