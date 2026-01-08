require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");

async function backfillUsers() {
    console.log("🚀 Starting User Backfill from Analyses...\n");

    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });

    try {
        // 1. Get unique users from resume_analyses
        const analysesRes = await pool.query(`
      SELECT DISTINCT user_id, user_email, user_name 
      FROM resume_analyses 
      WHERE user_id IS NOT NULL
    `);

        console.log(`📊 Found ${analysesRes.rows.length} unique users in analyses.`);

        for (const row of analysesRes.rows) {
            console.log(`📦 Processing user: ${row.user_email}`);

            // Try to insert only if not exists
            await pool.query(`
        INSERT INTO public.users (id, email, name, login_count)
        VALUES ($1, $2, $3, 1)
        ON CONFLICT (id) DO NOTHING
      `, [row.user_id, row.user_email, row.user_name]);

            // Also try to sync by email in case ID changed
            await pool.query(`
        INSERT INTO public.users (id, email, name, login_count)
        VALUES ($1, $2, $3, 1)
        ON CONFLICT (email) DO NOTHING
      `, [row.user_id, row.user_email, row.user_name]);
        }

        console.log("\n✅ User Backfill Complete!");
    } catch (err) {
        console.error("\n❌ Backfill Error:", err.message);
    } finally {
        await pool.end();
    }
}

backfillUsers();
