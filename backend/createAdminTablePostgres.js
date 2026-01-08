require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

async function createAdminTable() {
    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false,
        },
    });

    try {
        console.log("🔧 Creating admins table in PostgreSQL...\n");

        // Create table
        await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log("✅ Admins table created successfully");

        // Check if admin exists
        const result = await pool.query(
            "SELECT * FROM admins WHERE email = $1",
            ["admin@skillgap.com"]
        );

        if (result.rows.length === 0) {
            // Create default admin
            const hashedPassword = await bcrypt.hash("admin123", 10);
            await pool.query(
                "INSERT INTO admins (email, password, name) VALUES ($1, $2, $3)",
                ["admin@skillgap.com", hashedPassword, "System Administrator"]
            );
            console.log("✅ Default admin user created");
            console.log("\n📧 Email: admin@skillgap.com");
            console.log("🔑 Password: admin123");
            console.log("⚠️  Please change the password after first login!\n");
        } else {
            console.log("ℹ️  Default admin user already exists\n");
        }

        console.log("🎉 Admin table initialization complete!");
    } catch (error) {
        console.error("❌ Error:", error.message);
        throw error;
    } finally {
        await pool.end();
    }
}

createAdminTable()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });
