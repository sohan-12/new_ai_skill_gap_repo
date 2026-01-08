require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");

async function checkData() {
    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });

    try {
        console.log("📊 Data Analysis:\n");

        const usersCount = await pool.query("SELECT COUNT(*) FROM users");
        console.log(`- Users count: ${usersCount.rows[0].count}`);

        const analysesCount = await pool.query("SELECT COUNT(*) FROM resume_analyses");
        console.log(`- Analyses count: ${analysesCount.rows[0].count}`);

        if (analysesCount.rows[0].count > 0) {
            const distinctUsers = await pool.query("SELECT DISTINCT user_id, user_email FROM resume_analyses");
            console.log("\n👤 Users found in analyses:");
            distinctUsers.rows.forEach(u => {
                console.log(`- ID: ${u.user_id}, Email: ${u.user_email}`);
            });
        }

    } catch (err) {
        console.error("❌ Error checking data:", err.message);
    } finally {
        await pool.end();
    }
}

checkData();
