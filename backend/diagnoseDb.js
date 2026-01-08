require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");

async function diagnose() {
    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });

    try {
        console.log("🔍 Database Connection Info:");
        console.log("URL:", process.env.DATABASE_URL.replace(/:[^:@]+@/, ":****@")); // Hide password

        const tablesRes = await pool.query(`
      SELECT table_schema, table_name 
      FROM information_schema.tables 
      WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
      ORDER BY table_schema, table_name
    `);

        console.log("\n📋 Existing Tables:");
        tablesRes.rows.forEach(row => {
            console.log(`- ${row.table_schema}.${row.table_name}`);
        });

        const usersRes = await pool.query("SELECT * FROM users LIMIT 1").catch(e => ({ error: e.message }));
        if (usersRes.error) {
            console.log("\n❌ Error querying 'users':", usersRes.error);
        } else {
            console.log("\n✅ 'users' table is accessible.");
        }

    } catch (err) {
        console.error("\n❌ Diagnosis Error:", err.message);
    } finally {
        await pool.end();
    }
}

diagnose();
