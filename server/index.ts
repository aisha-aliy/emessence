import express from "express";
import cors from "cors";
import { config } from "dotenv";
import { initializeDatabase, testConnection } from "./config/database";

// Import route handlers
import * as productRoutes from "./routes/products";
import * as customerRoutes from "./routes/customers";
import * as salesRoutes from "./routes/sales";

// Load environment variables
config();

const PORT = process.env.PORT || 3001;

// Create and configure Express app
export const createServer = () => {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      success: true,
      message: "Em & Essence Cosmetics API is running",
      timestamp: new Date().toISOString(),
    });
  });

  // Database status endpoint
  app.get("/api/db-status", async (req, res) => {
    try {
      const isConnected = await testConnection();
      res.json({
        success: true,
        database: {
          connected: isConnected,
          status: isConnected ? "Connected" : "Disconnected",
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Database status check failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  // Product routes
  app.get("/api/products", productRoutes.getAllProducts);
  app.get("/api/products/search", productRoutes.searchProducts);
  app.get("/api/products/low-stock", productRoutes.getLowStockProducts);
  app.get("/api/products/:id", productRoutes.getProductById);
  app.post("/api/products", productRoutes.createProduct);
  app.put("/api/products/:id", productRoutes.updateProduct);
  app.patch("/api/products/:id/quantity", productRoutes.updateProductQuantity);
  app.delete("/api/products/:id", productRoutes.deleteProduct);

  // Customer routes
  app.get("/api/customers", customerRoutes.getAllCustomers);
  app.get("/api/customers/analytics", customerRoutes.getCustomerAnalytics);
  app.get("/api/customers/:id", customerRoutes.getCustomerById);
  app.get(
    "/api/customers/:id/purchases",
    customerRoutes.getCustomerPurchaseHistory,
  );
  app.post("/api/customers", customerRoutes.createCustomer);
  app.post("/api/customers/bulk-import", customerRoutes.bulkImportCustomers);
  app.put("/api/customers/:id", customerRoutes.updateCustomer);
  app.patch("/api/customers/:id/spending", customerRoutes.updateCustomerSpending);
  app.delete("/api/customers/:id", customerRoutes.deleteCustomer);

  // Sales routes
  app.get("/api/sales", salesRoutes.getAllSales);
  app.get("/api/sales/analytics", salesRoutes.getSalesAnalytics);
  app.get("/api/sales/:id", salesRoutes.getSale);
  app.post("/api/sales", salesRoutes.createSale);
  app.post("/api/sales/sync", salesRoutes.syncOfflineSales);
  app.patch("/api/sales/:id/refund", salesRoutes.refundSale);

  // Legacy demo route (for compatibility)
  app.get("/api/demo", (req, res) => {
    res.json({
      message: "Em & Essence Cosmetics API - Database integration complete!",
    });
  });

  return app;
};

// Initialize database and start server (only when run directly, not through Vite)
const startServer = async () => {
  try {
    console.log("🚀 Starting Em & Essence Cosmetics API server...");

    // Initialize database
    console.log("📊 Initializing database...");
    const dbInitialized = await initializeDatabase();

    if (!dbInitialized) {
      console.warn(
        "⚠️ Database initialization failed, but server will continue...",
      );
    }

    // Create and start server
    const app = createServer();
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🌐 API Base URL: http://localhost:${PORT}/api`);
      console.log(`📖 Health Check: http://localhost:${PORT}/api/health`);
      console.log(`💾 Database Status: http://localhost:${PORT}/api/db-status`);
      console.log("\n📋 Available Endpoints:");
      console.log("  Products: GET/POST/PUT/DELETE /api/products");
      console.log("  Customers: GET/POST/PUT/DELETE /api/customers");
      console.log("  Sales: GET/POST/PATCH /api/sales");
      console.log(
        "  Analytics: GET /api/customers/analytics, /api/sales/analytics",
      );
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n🛑 Received SIGINT, shutting down gracefully...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n🛑 Received SIGTERM, shutting down gracefully...");
  process.exit(0);
});

// Only start server if this file is run directly (not through Vite)
// Check if this is the main module in ES module environment
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  startServer();
}

// Default export for compatibility
export default createServer();
