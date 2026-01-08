require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");

async function syncDatabase() {
    console.log("🚀 Starting Database Synchronization...\n");

    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });

    try {
        // 1. Users Table
        console.log("📦 Syncing 'users' table...");
        await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255),
        picture TEXT,
        login_count INTEGER DEFAULT 1,
        last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // 2. Admins Table
        console.log("📦 Syncing 'admins' table...");
        await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // 3. Resume Analyses Table
        console.log("📦 Syncing 'resume_analyses' table...");
        await pool.query(`
      CREATE TABLE IF NOT EXISTS resume_analyses (
        id SERIAL PRIMARY KEY,
        user_id TEXT NOT NULL,
        user_email TEXT NOT NULL,
        user_name TEXT,
        job_role TEXT NOT NULL,
        resume_text TEXT NOT NULL,
        match_percentage INTEGER NOT NULL,
        matched_skills TEXT NOT NULL,
        missing_skills TEXT NOT NULL,
        learning_roadmap TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // 4. Job Skills Table
        console.log("📦 Syncing 'job_skills' table...");
        await pool.query(`
      CREATE TABLE IF NOT EXISTS job_skills (
        id SERIAL PRIMARY KEY,
        job_role TEXT NOT NULL UNIQUE,
        required_skills TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        console.log("\n✅ Database Synchronization Complete!");
    } catch (err) {
        console.error("\n❌ Database Sync Error:", err.message);
    } finally {
        await pool.end();
    }
}

syncDatabase();
