require("dotenv").config({
    path: require("path").join(__dirname, "..", ".env"),
});
const db = require("./config/database");

/**
 * Initialize courses table
 */
async function initCoursesTable() {
    console.log("🔧 Initializing courses table...");

    try {
        const usePostgres = process.env.DATABASE_URL ? true : false;

        if (usePostgres) {
            await db.run(`
        CREATE TABLE IF NOT EXISTS courses (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          stream TEXT NOT NULL,
          url TEXT NOT NULL,
          icon TEXT,
          lessons INTEGER DEFAULT 0,
          hours INTEGER DEFAULT 0,
          color TEXT DEFAULT '#667eea',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
        } else {
            await db.run(`
        CREATE TABLE IF NOT EXISTS courses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          stream TEXT NOT NULL,
          url TEXT NOT NULL,
          icon TEXT,
          lessons INTEGER DEFAULT 0,
          hours INTEGER DEFAULT 0,
          color TEXT DEFAULT '#667eea',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
        }

        console.log("✅ Courses table created successfully");

        // Optional: Seed some initial data
        await seedInitialCourses();

        process.exit(0);
    } catch (err) {
        console.error("❌ Error creating courses table:", err);
        process.exit(1);
    }
}

async function seedInitialCourses() {
    const initialCourses = [
        {
            title: "Data Structures & Algorithms",
            stream: "Frontend Developer",
            url: "https://www.youtube.com/embed/KsmlnrGmZrw",
            icon: "🔍",
            lessons: 3,
            hours: 2,
            color: "#667eea"
        },
        {
            title: "Java Programming",
            stream: "Backend Developer",
            url: "https://www.youtube.com/embed/eIrMbAQSU34",
            icon: "☕",
            lessons: 1,
            hours: 1,
            color: "#764ba2"
        }
    ];

    try {
        const usePostgres = process.env.DATABASE_URL ? true : false;

        for (const course of initialCourses) {
            if (usePostgres) {
                await db.run(
                    `INSERT INTO courses (title, stream, url, icon, lessons, hours, color) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [course.title, course.stream, course.url, course.icon, course.lessons, course.hours, course.color]
                );
            } else {
                await db.run(
                    `INSERT INTO courses (title, stream, url, icon, lessons, hours, color) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [course.title, course.stream, course.url, course.icon, course.lessons, course.hours, course.color]
                );
            }
            console.log(`✅ Seeded: ${course.title}`);
        }
    } catch (err) {
        console.error("❌ Error seeding courses:", err);
    }
}

initCoursesTable();
