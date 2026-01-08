require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");

async function checkTables() {
    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false,
        },
    });

    try {
        const res = await pool.query(
            "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
        );
        console.log("Tables in database:", res.rows.map((r) => r.table_name).join(", "));

        // Check row counts for key tables
        for (const table of res.rows) {
            const countRes = await pool.query(`SELECT COUNT(*) FROM ${table.table_name}`);
            console.log(`- ${table.table_name}: ${countRes.rows[0].count} rows`);
        }
    } catch (err) {
        console.error("Error checking tables:", err.message);
    } finally {
        await pool.end();
    }
}

checkTables();
