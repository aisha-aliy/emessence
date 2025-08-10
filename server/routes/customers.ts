import { RequestHandler } from "express";
import { executeQuery } from "../config/database";
import { ResultSetHeader, RowDataPacket } from "mysql2";

// Customer interface
interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  date_joined: Date;
  last_purchase?: Date;
  total_spent: number;
  total_orders: number;
  status: "active" | "inactive";
  tier: "bronze" | "silver" | "gold" | "platinum";
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

// Get all customers
export const getAllCustomers: RequestHandler = async (req, res) => {
  try {
    const { status, tier, search } = req.query;

    let query = `
      SELECT 
        id, name, email, phone, address, date_joined, last_purchase,
        total_spent, total_orders, status, tier, notes, created_at, updated_at
      FROM customers 
      WHERE 1=1
    `;

    const params: any[] = [];

    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }

    if (tier) {
      query += ` AND tier = ?`;
      params.push(tier);
    }

    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` ORDER BY name ASC`;

    const customers = (await executeQuery(query, params)) as Customer[];

    res.json({
      success: true,
      data: customers,
      count: customers.length,
    });
  } catch (error) {
    console.error("Error fetching customers:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Get customer by ID
export const getCustomerById: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        id, name, email, phone, address, date_joined, last_purchase,
        total_spent, total_orders, status, tier, notes, created_at, updated_at
      FROM customers 
      WHERE id = ?
    `;

    const customers = (await executeQuery(query, [id])) as Customer[];

    if (customers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    res.json({
      success: true,
      data: customers[0],
    });
  } catch (error) {
    console.error("Error fetching customer:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch customer",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Create new customer
export const createCustomer: RequestHandler = async (req, res) => {
  try {
    const { name, email, phone, address, notes } = req.body;

    // Validation
    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and phone are required",
      });
    }

    // Check if email already exists
    const existingCustomer = (await executeQuery(
      "SELECT id FROM customers WHERE email = ?",
      [email],
    )) as RowDataPacket[];

    if (existingCustomer.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Customer with this email already exists",
      });
    }

    const query = `
      INSERT INTO customers 
      (name, email, phone, address, notes, status, tier)
      VALUES (?, ?, ?, ?, ?, 'active', 'bronze')
    `;

    const result = (await executeQuery(query, [
      name,
      email,
      phone,
      address,
      notes,
    ])) as ResultSetHeader;

    // Fetch the created customer
    const newCustomer = (await executeQuery(
      "SELECT * FROM customers WHERE id = ?",
      [result.insertId],
    )) as Customer[];

    res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: newCustomer[0],
    });
  } catch (error) {
    console.error("Error creating customer:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create customer",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Update customer
export const updateCustomer: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, address, status, notes } = req.body;

    // Check if customer exists
    const existingCustomer = (await executeQuery(
      "SELECT id FROM customers WHERE id = ?",
      [id],
    )) as RowDataPacket[];

    if (existingCustomer.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Check if email is being changed and if it already exists
    if (email) {
      const emailExists = (await executeQuery(
        "SELECT id FROM customers WHERE email = ? AND id != ?",
        [email, id],
      )) as RowDataPacket[];

      if (emailExists.length > 0) {
        return res.status(409).json({
          success: false,
          message: "Customer with this email already exists",
        });
      }
    }

    const query = `
      UPDATE customers 
      SET name = ?, email = ?, phone = ?, address = ?, status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await executeQuery(query, [
      name,
      email,
      phone,
      address,
      status || "active",
      notes,
      id,
    ]);

    // Fetch updated customer
    const updatedCustomer = (await executeQuery(
      "SELECT * FROM customers WHERE id = ?",
      [id],
    )) as Customer[];

    res.json({
      success: true,
      message: "Customer updated successfully",
      data: updatedCustomer[0],
    });
  } catch (error) {
    console.error("Error updating customer:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update customer",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Delete customer
export const deleteCustomer: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if customer exists
    const existingCustomer = (await executeQuery(
      "SELECT id FROM customers WHERE id = ?",
      [id],
    )) as RowDataPacket[];

    if (existingCustomer.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Check if customer has sales history
    const customerSales = (await executeQuery(
      "SELECT COUNT(*) as count FROM sales WHERE customer_id = ?",
      [id],
    )) as RowDataPacket[];

    if (customerSales[0].count > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete customer with sales history. Consider marking as inactive instead.",
      });
    }

    await executeQuery("DELETE FROM customers WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting customer:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete customer",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Get customer purchase history
export const getCustomerPurchaseHistory: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10, offset = 0 } = req.query;

    const query = `
      SELECT 
        s.id, s.total_amount, s.transaction_date, s.status, s.payment_method,
        COUNT(si.id) as items_count
      FROM sales s
      LEFT JOIN sale_items si ON s.id = si.sale_id
      WHERE s.customer_id = ?
      GROUP BY s.id
      ORDER BY s.transaction_date DESC
      LIMIT ? OFFSET ?
    `;

    const purchases = await executeQuery(query, [
      id,
      parseInt(limit as string),
      parseInt(offset as string),
    ]);

    res.json({
      success: true,
      data: purchases,
    });
  } catch (error) {
    console.error("Error fetching customer purchase history:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch customer purchase history",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Update customer spending and tier
export const updateCustomerSpending: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, increment_orders = true } = req.body;

    if (amount === undefined || amount < 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amount is required",
      });
    }

    // Get current customer data
    const customerData = (await executeQuery(
      "SELECT total_spent, total_orders FROM customers WHERE id = ?",
      [id],
    )) as RowDataPacket[];

    if (customerData.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const currentSpent = parseFloat(customerData[0].total_spent);
    const currentOrders = parseInt(customerData[0].total_orders);

    const newTotalSpent = currentSpent + amount;
    const newTotalOrders = increment_orders ? currentOrders + 1 : currentOrders;

    // Determine new tier based on spending
    let newTier = "bronze";
    if (newTotalSpent >= 400000) newTier = "platinum";
    else if (newTotalSpent >= 200000) newTier = "gold";
    else if (newTotalSpent >= 100000) newTier = "silver";

    const query = `
      UPDATE customers 
      SET total_spent = ?, total_orders = ?, tier = ?, last_purchase = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await executeQuery(query, [newTotalSpent, newTotalOrders, newTier, id]);

    // Fetch updated customer
    const updatedCustomer = (await executeQuery(
      "SELECT * FROM customers WHERE id = ?",
      [id],
    )) as Customer[];

    res.json({
      success: true,
      message: "Customer spending updated successfully",
      data: updatedCustomer[0],
    });
  } catch (error) {
    console.error("Error updating customer spending:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update customer spending",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Get customer analytics
export const getCustomerAnalytics: RequestHandler = async (req, res) => {
  try {
    // Total customers
    const totalCustomersResult = (await executeQuery(
      "SELECT COUNT(*) as total FROM customers",
    )) as RowDataPacket[];

    // Active customers
    const activeCustomersResult = (await executeQuery(
      'SELECT COUNT(*) as active FROM customers WHERE status = "active"',
    )) as RowDataPacket[];

    // Customer tiers
    const tierDistributionResult = (await executeQuery(`
      SELECT tier, COUNT(*) as count 
      FROM customers 
      GROUP BY tier
    `)) as RowDataPacket[];

    // Top customers by spending
    const topCustomersResult = (await executeQuery(`
      SELECT id, name, total_spent, total_orders, tier
      FROM customers 
      ORDER BY total_spent DESC 
      LIMIT 10
    `)) as RowDataPacket[];

    // Monthly new customers (last 6 months)
    const monthlyNewCustomersResult = (await executeQuery(`
      SELECT 
        DATE_FORMAT(date_joined, '%Y-%m') as month,
        COUNT(*) as count
      FROM customers 
      WHERE date_joined >= DATE_SUB(CURRENT_DATE, INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(date_joined, '%Y-%m')
      ORDER BY month ASC
    `)) as RowDataPacket[];

    // Customer lifetime value metrics
    const totalRevenue = (await executeQuery(
      "SELECT SUM(total_spent) as revenue FROM customers",
    )) as RowDataPacket[];

    const totalOrders = (await executeQuery(
      "SELECT SUM(total_orders) as orders FROM customers",
    )) as RowDataPacket[];

    const analytics = {
      totalCustomers: totalCustomersResult[0].total,
      activeCustomers: activeCustomersResult[0].active,
      tierDistribution: tierDistributionResult.reduce((acc: any, item: any) => {
        acc[item.tier] = item.count;
        return acc;
      }, {}),
      topCustomers: topCustomersResult,
      monthlyNewCustomers: monthlyNewCustomersResult,
      totalRevenue: totalRevenue[0].revenue || 0,
      totalOrders: totalOrders[0].orders || 0,
      averageOrderValue:
        totalOrders[0].orders > 0
          ? (totalRevenue[0].revenue || 0) / totalOrders[0].orders
          : 0,
      averageCustomerValue:
        totalCustomersResult[0].total > 0
          ? (totalRevenue[0].revenue || 0) / totalCustomersResult[0].total
          : 0,
    };

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error("Error fetching customer analytics:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch customer analytics",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Bulk import customers
export const bulkImportCustomers: RequestHandler = async (req, res) => {
  try {
    const { customers } = req.body;

    if (!Array.isArray(customers) || customers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Valid customers array is required",
      });
    }

    const results = [];
    let successCount = 0;
    let errorCount = 0;

    for (const customer of customers) {
      try {
        const { name, email, phone, address, notes } = customer;

        // Basic validation
        if (!name || !email || !phone) {
          results.push({
            customer,
            success: false,
            error: "Name, email, and phone are required",
          });
          errorCount++;
          continue;
        }

        // Check if email already exists
        const existingCustomer = (await executeQuery(
          "SELECT id FROM customers WHERE email = ?",
          [email],
        )) as RowDataPacket[];

        if (existingCustomer.length > 0) {
          results.push({
            customer,
            success: false,
            error: "Email already exists",
          });
          errorCount++;
          continue;
        }

        // Insert customer
        const query = `
          INSERT INTO customers 
          (name, email, phone, address, notes, status, tier)
          VALUES (?, ?, ?, ?, ?, 'active', 'bronze')
        `;

        const result = (await executeQuery(query, [
          name,
          email,
          phone,
          address,
          notes,
        ])) as ResultSetHeader;

        results.push({
          customer,
          success: true,
          id: result.insertId,
        });
        successCount++;
      } catch (error) {
        results.push({
          customer,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
        errorCount++;
      }
    }

    res.json({
      success: true,
      message: `Import completed: ${successCount} successful, ${errorCount} failed`,
      data: {
        successCount,
        errorCount,
        results,
      },
    });
  } catch (error) {
    console.error("Error importing customers:", error);
    res.status(500).json({
      success: false,
      message: "Failed to import customers",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
