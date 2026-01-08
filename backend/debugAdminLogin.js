const dbAsync = require("./config/database");
const bcrypt = require("bcrypt");

async function debugAdminLogin() {
    console.log("🔍 Debugging admin login...\n");

    try {
        const email = "admin@skillgap.com";
        const password = "admin123";

        console.log("1. Checking if admin exists in database...");
        const admin = await dbAsync.get("SELECT * FROM admins WHERE email = ?", [
            email,
        ]);

        if (!admin) {
            console.log("❌ Admin not found in database!");
            console.log("Run: node initAdminTable.js");
            process.exit(1);
        }

        console.log("✅ Admin found:");
        console.log("   ID:", admin.id);
        console.log("   Email:", admin.email);
        console.log("   Name:", admin.name);
        console.log("   Password hash:", admin.password.substring(0, 30) + "...");

        console.log("\n2. Verifying password...");
        const isValidPassword = await bcrypt.compare(password, admin.password);

        if (!isValidPassword) {
            console.log("❌ Password does not match!");
            console.log("The stored hash might be corrupted.");
            process.exit(1);
        }

        console.log("✅ Password is correct!");
        console.log("\n✅ Everything looks good! Admin login should work.");
    } catch (error) {
        console.log("\n❌ Error occurred:");
        console.error(error);
    } finally {
        process.exit(0);
    }
}

debugAdminLogin();
