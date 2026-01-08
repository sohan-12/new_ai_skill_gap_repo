require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");

async function testStats() {
    console.log("🔍 Testing stats queries...\n");
    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });

    try {
        // 1. Total Users
        const usersRes = await pool.query("SELECT COUNT(*) as count FROM users");
        console.log("Total Users Result:", usersRes.rows[0]);

        // 2. Total Analyses
        const analysesRes = await pool.query("SELECT COUNT(*) as count FROM resume_analyses");
        console.log("Total Analyses Result:", analysesRes.rows[0]);

        // 3. Recent Activity
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentRes = await pool.query(
            "SELECT COUNT(*) as count FROM resume_analyses WHERE created_at >= $1",
            [sevenDaysAgo.toISOString()]
        );
        console.log("Recent Activity Result:", recentRes.rows[0]);

        // 4. Unique Job Roles
        const rolesRes = await pool.query("SELECT COUNT(DISTINCT job_role) as count FROM resume_analyses");
        console.log("Unique Roles Result:", rolesRes.rows[0]);

        // 5. Total Logins
        const loginsRes = await pool.query("SELECT SUM(login_count) as count FROM users");
        console.log("Total Logins Result:", loginsRes.rows[0]);

        // 6. Top Job Roles
        const topRes = await pool.query(`
      SELECT job_role, COUNT(*) as count 
      FROM resume_analyses 
      WHERE job_role IS NOT NULL 
      GROUP BY job_role 
      ORDER BY count DESC 
      LIMIT 5
    `);
        console.log("Top Job Roles Result:", topRes.rows);

        const stats = {
            totalUsers: parseInt(usersRes.rows[0]?.count || 0),
            totalAnalyses: parseInt(analysesRes.rows[0]?.count || 0),
            recentAnalyses: parseInt(recentRes.rows[0]?.count || 0),
            uniqueJobRoles: parseInt(rolesRes.rows[0]?.count || 0),
            totalLogins: parseInt(loginsRes.rows[0]?.count || 0),
            topJobRoles: topRes.rows,
        };
        console.log("\n✅ Final Stats Object:", stats);
        console.log("JSON Test:", JSON.stringify(stats));

    } catch (err) {
        console.error("❌ Stats Query Error:", err.message);
        console.error(err.stack);
    } finally {
        await pool.end();
    }
}

testStats();
