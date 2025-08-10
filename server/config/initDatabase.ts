import fs from "fs";
import path from "path";
import { executeQuery, testConnection } from "./database";

export const initializeDatabase = async () => {
  try {
    console.log("🔄 Initializing database...");

    // Test connection first
    const isConnected = await testConnection();
    if (!isConnected) {
      throw new Error("Database connection failed");
    }

    // Read schema file
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");

    // Split SQL statements by semicolon and execute each
    const statements = schema
      .split(";")
      .map((stmt) => stmt.trim())
      .filter((stmt) => stmt.length > 0 && !stmt.startsWith("--"));

    console.log(`📝 Executing ${statements.length} SQL statements...`);

    for (const statement of statements) {
      try {
        await executeQuery(statement);
      } catch (error) {
        // Log error but continue with other statements
        console.warn("⚠️ Statement warning:", error);
      }
    }

    console.log("✅ Database initialized successfully");
    return true;
  } catch (error) {
    console.error("❌ Database initialization failed:", error);
    return false;
  }
};

// Run initialization if this file is executed directly
// Check if this is the main module in ES module environment
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  initializeDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
