#!/usr/bin/env node

/**
 * Database Setup Script for Em & Essence Cosmetics
 *
 * This script helps you set up the MySQL database for the application.
 * Make sure you have MySQL installed and running before running this script.
 */

const fs = require("fs");
const path = require("path");

console.log("🎨 Em & Essence Cosmetics - Database Setup");
console.log("==========================================\n");

// Check if .env file exists
const envPath = path.join(process.cwd(), ".env");
const envExamplePath = path.join(process.cwd(), ".env.example");

if (!fs.existsSync(envPath)) {
  console.log("📋 Creating .env file from template...");

  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log("✅ .env file created successfully!");
    console.log(
      "📝 Please edit the .env file with your database credentials:\n",
    );
  } else {
    console.log("❌ .env.example file not found. Creating basic .env file...");

    const basicEnv = `# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=em_essence_cosmetics
DB_PORT=3306
DB_SSL=false

# Server Configuration
PORT=3001

# JWT Configuration
JWT_SECRET=your_jwt_secret_here_change_in_production

NODE_ENV=development
`;

    fs.writeFileSync(envPath, basicEnv);
    console.log("✅ Basic .env file created!");
  }

  console.log("   - DB_HOST: Your MySQL host (usually localhost)");
  console.log("   - DB_USER: Your MySQL username");
  console.log("   - DB_PASSWORD: Your MySQL password");
  console.log("   - DB_NAME: Database name (em_essence_cosmetics)");
  console.log("   - DB_PORT: MySQL port (usually 3306)\n");
} else {
  console.log("✅ .env file already exists");
}

console.log("📊 Database Setup Instructions:");
console.log("================================\n");

console.log("1. Make sure MySQL is installed and running");
console.log("2. Create the database (if it doesn't exist):");
console.log("   mysql -u root -p");
console.log("   CREATE DATABASE em_essence_cosmetics;");
console.log("   exit;\n");

console.log("3. Update your .env file with the correct database credentials\n");

console.log("4. Install dependencies (if not done already):");
console.log("   npm install\n");

console.log("5. Start the development server:");
console.log("   npm run dev\n");

console.log("🚀 The server will automatically:");
console.log("   - Test the database connection");
console.log("   - Create all necessary tables");
console.log("   - Insert sample data");
console.log("   - Start the API server\n");

console.log("📱 Frontend will be available at: http://localhost:8080");
console.log("🔌 API will be available at: http://localhost:3001/api");
console.log("🏥 Health check: http://localhost:3001/api/health");
console.log("💾 Database status: http://localhost:3001/api/db-status\n");

console.log("🆘 Troubleshooting:");
console.log("===================");
console.log("- Make sure MySQL is running on your system");
console.log("- Check your database credentials in .env");
console.log('- Ensure the database "em_essence_cosmetics" exists');
console.log("- Check that the database user has proper permissions");
console.log("- For connection issues, try DB_SSL=false in .env\n");

console.log("🎯 Production Deployment:");
console.log("=========================");
console.log("- Update .env with production database credentials");
console.log("- Set NODE_ENV=production");
console.log("- Use a secure JWT_SECRET");
console.log("- Consider using a managed database service like:");
console.log("  • PlanetScale (MySQL)");
console.log("  • Railway (MySQL)");
console.log("  • AWS RDS");
console.log("  • Google Cloud SQL\n");

console.log("✨ Happy coding with Em & Essence Cosmetics! ✨");
