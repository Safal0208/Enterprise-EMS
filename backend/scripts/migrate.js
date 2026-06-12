require("dotenv").config();
const fs = require("fs");
const path = require("path");
const pool = require("../src/config/db");

const action = process.argv[2] || "up";

async function main() {
    console.log(`Starting migration script: ${action}`);
    
    // Create migrations table if not exists
    await pool.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version VARCHAR(255) PRIMARY KEY,
            applied_at TIMESTAMP DEFAULT NOW()
        )
    `);

    const migrationsDir = path.join(__dirname, "../migrations");
    const files = fs.readdirSync(migrationsDir).sort();

    if (action === "up") {
        const upFiles = files.filter(f => f.endsWith(".up.sql"));
        const appliedRes = await pool.query("SELECT version FROM schema_migrations");
        const appliedVersions = new Set(appliedRes.rows.map(r => r.version));

        for (const file of upFiles) {
            const version = file.split("_")[0];
            if (!appliedVersions.has(version)) {
                console.log(`Applying up migration: ${file}`);
                const filePath = path.join(migrationsDir, file);
                const sql = fs.readFileSync(filePath, "utf8");

                const client = await pool.connect();
                try {
                    await client.query("BEGIN");
                    await client.query(sql);
                    await client.query("INSERT INTO schema_migrations (version) VALUES ($1)", [version]);
                    await client.query("COMMIT");
                    console.log(`Successfully applied migration version: ${version}`);
                } catch (err) {
                    await client.query("ROLLBACK");
                    console.error(`Error applying migration ${file}:`, err);
                    process.exit(1);
                } finally {
                    client.release();
                }
            } else {
                console.log(`Skipping already applied migration: ${file}`);
            }
        }
    } else if (action === "down") {
        const appliedRes = await pool.query("SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1");
        if (appliedRes.rows.length === 0) {
            console.log("No migrations to rollback.");
            process.exit(0);
        }

        const latestVersion = appliedRes.rows[0].version;
        const downFile = files.find(f => f.startsWith(latestVersion) && f.endsWith(".down.sql"));

        if (!downFile) {
            console.error(`Down migration file not found for version: ${latestVersion}`);
            process.exit(1);
        }

        console.log(`Applying down migration / rollback: ${downFile}`);
        const filePath = path.join(migrationsDir, downFile);
        const sql = fs.readFileSync(filePath, "utf8");

        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            await client.query(sql);
            await client.query("DELETE FROM schema_migrations WHERE version = $1", [latestVersion]);
            await client.query("COMMIT");
            console.log(`Successfully rolled back version: ${latestVersion}`);
        } catch (err) {
            await client.query("ROLLBACK");
            console.error(`Error rolling back migration ${downFile}:`, err);
            process.exit(1);
        } finally {
            client.release();
        }
    } else {
        console.error(`Unknown action: ${action}. Use 'up' or 'down'.`);
        process.exit(1);
    }

    console.log("Migration script execution completed.");
    process.exit(0);
}

main().catch(err => {
    console.error("Migration fatal error:", err);
    process.exit(1);
});
