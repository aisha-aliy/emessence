import { RequestHandler } from "express";
import { executeQuery, getConnection } from "../config/database";
import { ResultSetHeader, RowDataPacket } from "mysql2";

// Sales interfaces
interface SaleItem {
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Sale {
  id: number;
  customer_id?: number;
  cashier_id: number;
  total_amount: number;
  payment_method: "cash" | "card" | "transfer";
  transaction_date: Date;
  status: "completed" | "refunded" | "pending";
  notes?: string;
  offline_id?: string;
  items: SaleItem[];
}

// Create new sale with transaction handling
export const createSale: RequestHandler = async (req, res) => {
  const connection = await getConnection();

  try {
    await connection.beginTransaction();

    const {
      customer_id,
      cashier_id = 1, // Default admin user
      items,
      payment_method = "cash",
      notes,
      offline_id,
    } = req.body;

    // Validation
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Items array is required and cannot be empty",
      });
    }

    // Calculate total amount
    let totalAmount = 0;
    const validatedItems: SaleItem[] = [];

    for (const item of items) {
      const { product_id, quantity, unit_price } = item;

      if (
        !product_id ||
        !quantity ||
        quantity <= 0 ||
        !unit_price ||
        unit_price <= 0
      ) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({
          success: false,
          message:
            "Each item must have valid product_id, quantity, and unit_price",
        });
      }

      // Check product availability
      const [productResult] = (await connection.execute(
        "SELECT quantity_available, price FROM products WHERE id = ?",
        [product_id],
      )) as [RowDataPacket[], any];

      if (productResult.length === 0) {
        await connection.rollback();
        connection.release();
        return res.status(404).json({
          success: false,
          message: `Product with ID ${product_id} not found`,
        });
      }

      const availableQuantity = productResult[0].quantity_available;
      if (availableQuantity < quantity) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product ID ${product_id}. Available: ${availableQuantity}, Requested: ${quantity}`,
        });
      }

      const subtotal = quantity * unit_price;
      totalAmount += subtotal;

      validatedItems.push({
        product_id,
        quantity,
        unit_price,
        subtotal,
      });
    }

    // Create sale record
    const [saleResult] = (await connection.execute(
      `
      INSERT INTO sales 
      (customer_id, cashier_id, total_amount, payment_method, notes, offline_id, status)
      VALUES (?, ?, ?, ?, ?, ?, 'completed')
    `,
      [
        customer_id || null,
        cashier_id,
        totalAmount,
        payment_method,
        notes,
        offline_id,
      ],
    )) as [ResultSetHeader, any];

    const saleId = saleResult.insertId;

    // Create sale items and update product quantities
    for (const item of validatedItems) {
      // Insert sale item
      await connection.execute(
        `
        INSERT INTO sale_items 
        (sale_id, product_id, quantity, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?)
      `,
        [
          saleId,
          item.product_id,
          item.quantity,
          item.unit_price,
          item.subtotal,
        ],
      );

      // Update product quantities
      await connection.execute(
        `
        UPDATE products 
        SET quantity_available = quantity_available - ?, 
            quantity_sold = quantity_sold + ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
        [item.quantity, item.quantity, item.product_id],
      );
    }

    // Update customer spending if customer provided
    if (customer_id) {
      await connection.execute(
        `
        UPDATE customers 
        SET total_spent = total_spent + ?, 
            total_orders = total_orders + 1,
            last_purchase = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
        [totalAmount, customer_id],
      );

      // Update customer tier based on new spending
      const [customerResult] = (await connection.execute(
        "SELECT total_spent FROM customers WHERE id = ?",
        [customer_id],
      )) as [RowDataPacket[], any];

      if (customerResult.length > 0) {
        const newTotalSpent = parseFloat(customerResult[0].total_spent);
        let newTier = "bronze";
        if (newTotalSpent >= 400000) newTier = "platinum";
        else if (newTotalSpent >= 200000) newTier = "gold";
        else if (newTotalSpent >= 100000) newTier = "silver";

        await connection.execute("UPDATE customers SET tier = ? WHERE id = ?", [
          newTier,
          customer_id,
        ]);
      }
    }

    await connection.commit();
    connection.release();

    // Fetch the complete sale with items
    const saleWithItems = await getSaleById(saleId);

    res.status(201).json({
      success: true,
      message: "Sale created successfully",
      data: saleWithItems,
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error("Error creating sale:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create sale",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Helper function to get sale by ID with items
const getSaleById = async (saleId: number) => {
  const saleQuery = `
    SELECT 
      s.id, s.customer_id, s.cashier_id, s.total_amount, s.payment_method,
      s.transaction_date, s.status, s.notes, s.offline_id,
      c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
      u.name as cashier_name
    FROM sales s
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN users u ON s.cashier_id = u.id
    WHERE s.id = ?
  `;

  const itemsQuery = `
    SELECT 
      si.product_id, si.quantity, si.unit_price, si.subtotal,
      p.name as product_name, p.category
    FROM sale_items si
    JOIN products p ON si.product_id = p.id
    WHERE si.sale_id = ?
  `;

  const [saleResult] = (await executeQuery(saleQuery, [saleId])) as [
    RowDataPacket[],
  ];
  const items = (await executeQuery(itemsQuery, [saleId])) as RowDataPacket[];

  if (saleResult.length === 0) return null;

  return {
    ...saleResult[0],
    items,
  };
};

// Get all sales
export const getAllSales: RequestHandler = async (req, res) => {
  try {
    const {
      status,
      customer_id,
      cashier_id,
      start_date,
      end_date,
      limit = 50,
      offset = 0,
    } = req.query;

    let query = `
      SELECT 
        s.id, s.customer_id, s.cashier_id, s.total_amount, s.payment_method,
        s.transaction_date, s.status, s.notes,
        c.name as customer_name, c.email as customer_email,
        u.name as cashier_name,
        COUNT(si.id) as items_count
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN users u ON s.cashier_id = u.id
      LEFT JOIN sale_items si ON s.id = si.sale_id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (status) {
      query += ` AND s.status = ?`;
      params.push(status);
    }

    if (customer_id) {
      query += ` AND s.customer_id = ?`;
      params.push(customer_id);
    }

    if (cashier_id) {
      query += ` AND s.cashier_id = ?`;
      params.push(cashier_id);
    }

    if (start_date) {
      query += ` AND DATE(s.transaction_date) >= ?`;
      params.push(start_date);
    }

    if (end_date) {
      query += ` AND DATE(s.transaction_date) <= ?`;
      params.push(end_date);
    }

    query += ` 
      GROUP BY s.id
      ORDER BY s.transaction_date DESC 
      LIMIT ? OFFSET ?
    `;

    params.push(parseInt(limit as string), parseInt(offset as string));

    const sales = await executeQuery(query, params);

    res.json({
      success: true,
      data: sales,
    });
  } catch (error) {
    console.error("Error fetching sales:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch sales",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Get sale by ID
export const getSale: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const sale = await getSaleById(parseInt(id));

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Sale not found",
      });
    }

    res.json({
      success: true,
      data: sale,
    });
  } catch (error) {
    console.error("Error fetching sale:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch sale",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Refund sale
export const refundSale: RequestHandler = async (req, res) => {
  const connection = await getConnection();

  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { reason } = req.body;

    // Get sale details
    const [saleResult] = (await connection.execute(
      'SELECT * FROM sales WHERE id = ? AND status = "completed"',
      [id],
    )) as [RowDataPacket[], any];

    if (saleResult.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({
        success: false,
        message: "Sale not found or already refunded",
      });
    }

    const sale = saleResult[0];

    // Get sale items
    const [itemsResult] = (await connection.execute(
      "SELECT * FROM sale_items WHERE sale_id = ?",
      [id],
    )) as [RowDataPacket[], any];

    // Update sale status
    await connection.execute(
      `
      UPDATE sales 
      SET status = 'refunded', notes = CONCAT(COALESCE(notes, ''), ' - Refunded: ', ?)
      WHERE id = ?
    `,
      [reason || "No reason provided", id],
    );

    // Restore product quantities
    for (const item of itemsResult) {
      await connection.execute(
        `
        UPDATE products 
        SET quantity_available = quantity_available + ?, 
            quantity_sold = quantity_sold - ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
        [item.quantity, item.quantity, item.product_id],
      );
    }

    // Update customer spending if customer exists
    if (sale.customer_id) {
      await connection.execute(
        `
        UPDATE customers 
        SET total_spent = GREATEST(0, total_spent - ?), 
            total_orders = GREATEST(0, total_orders - 1),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
        [sale.total_amount, sale.customer_id],
      );

      // Recalculate customer tier
      const [customerResult] = (await connection.execute(
        "SELECT total_spent FROM customers WHERE id = ?",
        [sale.customer_id],
      )) as [RowDataPacket[], any];

      if (customerResult.length > 0) {
        const newTotalSpent = parseFloat(customerResult[0].total_spent);
        let newTier = "bronze";
        if (newTotalSpent >= 400000) newTier = "platinum";
        else if (newTotalSpent >= 200000) newTier = "gold";
        else if (newTotalSpent >= 100000) newTier = "silver";

        await connection.execute("UPDATE customers SET tier = ? WHERE id = ?", [
          newTier,
          sale.customer_id,
        ]);
      }
    }

    await connection.commit();
    connection.release();

    res.json({
      success: true,
      message: "Sale refunded successfully",
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error("Error refunding sale:", error);
    res.status(500).json({
      success: false,
      message: "Failed to refund sale",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Get sales analytics
export const getSalesAnalytics: RequestHandler = async (req, res) => {
  try {
    const { period = "today" } = req.query;

    let dateFilter = "";
    const params: any[] = [];

    switch (period) {
      case "today":
        dateFilter = "DATE(transaction_date) = CURDATE()";
        break;
      case "week":
        dateFilter = "YEARWEEK(transaction_date) = YEARWEEK(CURDATE())";
        break;
      case "month":
        dateFilter =
          "YEAR(transaction_date) = YEAR(CURDATE()) AND MONTH(transaction_date) = MONTH(CURDATE())";
        break;
      case "year":
        dateFilter = "YEAR(transaction_date) = YEAR(CURDATE())";
        break;
      default:
        dateFilter = "1=1";
    }

    // Total sales and transactions
    const totalSalesResult = (await executeQuery(
      `
      SELECT 
        COUNT(*) as total_transactions,
        SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as total_revenue,
        SUM(CASE WHEN status = 'refunded' THEN total_amount ELSE 0 END) as total_refunds,
        AVG(CASE WHEN status = 'completed' THEN total_amount ELSE NULL END) as avg_sale_amount
      FROM sales 
      WHERE ${dateFilter}
    `,
      params,
    )) as RowDataPacket[];

    // Sales by payment method
    const paymentMethodResult = (await executeQuery(
      `
      SELECT 
        payment_method,
        COUNT(*) as count,
        SUM(total_amount) as total
      FROM sales 
      WHERE ${dateFilter} AND status = 'completed'
      GROUP BY payment_method
    `,
      params,
    )) as RowDataPacket[];

    // Top selling products
    const topProductsResult = (await executeQuery(
      `
      SELECT 
        p.id, p.name, p.category,
        SUM(si.quantity) as total_quantity,
        SUM(si.subtotal) as total_revenue,
        COUNT(DISTINCT s.id) as transaction_count
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      JOIN sales s ON si.sale_id = s.id
      WHERE ${dateFilter} AND s.status = 'completed'
      GROUP BY p.id, p.name, p.category
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
      params,
    )) as RowDataPacket[];

    // Hourly sales (for today only)
    let hourlySales = [];
    if (period === "today") {
      hourlySales = (await executeQuery(`
        SELECT 
          HOUR(transaction_date) as hour,
          COUNT(*) as transactions,
          SUM(total_amount) as revenue
        FROM sales 
        WHERE DATE(transaction_date) = CURDATE() AND status = 'completed'
        GROUP BY HOUR(transaction_date)
        ORDER BY hour
      `)) as RowDataPacket[];
    }

    const analytics = {
      summary: totalSalesResult[0],
      paymentMethods: paymentMethodResult,
      topProducts: topProductsResult,
      hourlySales,
    };

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error("Error fetching sales analytics:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch sales analytics",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Sync offline sales
export const syncOfflineSales: RequestHandler = async (req, res) => {
  try {
    const { sales } = req.body;

    if (!Array.isArray(sales) || sales.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Sales array is required",
      });
    }

    const results = [];
    let successCount = 0;
    let errorCount = 0;

    for (const saleData of sales) {
      try {
        const { offline_id } = saleData;

        // Check if offline sale already exists
        const existingSale = (await executeQuery(
          "SELECT id FROM sales WHERE offline_id = ?",
          [offline_id],
        )) as RowDataPacket[];

        if (existingSale.length > 0) {
          results.push({
            offline_id,
            success: false,
            error: "Sale already synced",
          });
          errorCount++;
          continue;
        }

        // Create the sale using the existing createSale logic
        const mockReq = { body: saleData } as any;
        const mockRes = {
          status: (code: number) => ({
            json: (data: any) => {
              if (data.success) {
                results.push({
                  offline_id,
                  success: true,
                  sale_id: data.data.id,
                });
                successCount++;
              } else {
                results.push({
                  offline_id,
                  success: false,
                  error: data.message,
                });
                errorCount++;
              }
            },
          }),
          json: (data: any) => {
            if (data.success) {
              results.push({
                offline_id,
                success: true,
                sale_id: data.data.id,
              });
              successCount++;
            } else {
              results.push({
                offline_id,
                success: false,
                error: data.message,
              });
              errorCount++;
            }
          },
        } as any;

        await createSale(mockReq, mockRes, () => {});
      } catch (error) {
        results.push({
          offline_id: saleData.offline_id,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
        errorCount++;
      }
    }

    res.json({
      success: true,
      message: `Sync completed: ${successCount} successful, ${errorCount} failed`,
      data: {
        successCount,
        errorCount,
        results,
      },
    });
  } catch (error) {
    console.error("Error syncing offline sales:", error);
    res.status(500).json({
      success: false,
      message: "Failed to sync offline sales",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
