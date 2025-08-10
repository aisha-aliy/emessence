import { RequestHandler } from "express";
import { executeQuery } from "../config/database";
import { ResultSetHeader, RowDataPacket } from "mysql2";

// Product interface
interface Product {
  id: number;
  name: string;
  price: number;
  quantity_available: number;
  quantity_sold: number;
  category: string;
  low_stock_threshold: number;
  description?: string;
  sku?: string;
  created_at: Date;
  updated_at: Date;
}

// Get all products
export const getAllProducts: RequestHandler = async (req, res) => {
  try {
    const query = `
      SELECT 
        id, name, price, quantity_available, quantity_sold, 
        category, low_stock_threshold, description, sku, 
        created_at, updated_at
      FROM products 
      ORDER BY name ASC
    `;

    const products = (await executeQuery(query)) as Product[];

    res.json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Get product by ID
export const getProductById: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        id, name, price, quantity_available, quantity_sold, 
        category, low_stock_threshold, description, sku, 
        created_at, updated_at
      FROM products 
      WHERE id = ?
    `;

    const products = (await executeQuery(query, [id])) as Product[];

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      data: products[0],
    });
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Create new product
export const createProduct: RequestHandler = async (req, res) => {
  try {
    const {
      name,
      price,
      quantity_available,
      category,
      low_stock_threshold = 10,
      description,
      sku,
    } = req.body;

    // Validation
    if (!name || !price || quantity_available === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: "Name, price, quantity_available, and category are required",
      });
    }

    const query = `
      INSERT INTO products 
      (name, price, quantity_available, category, low_stock_threshold, description, sku)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const result = (await executeQuery(query, [
      name,
      price,
      quantity_available,
      category,
      low_stock_threshold,
      description,
      sku,
    ])) as ResultSetHeader;

    // Fetch the created product
    const newProduct = (await executeQuery(
      "SELECT * FROM products WHERE id = ?",
      [result.insertId],
    )) as Product[];

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: newProduct[0],
    });
  } catch (error) {
    console.error("Error creating product:", error);

    // Handle duplicate SKU error
    if (error instanceof Error && error.message.includes("Duplicate entry")) {
      return res.status(409).json({
        success: false,
        message: "Product with this SKU already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create product",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Update product
export const updateProduct: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      price,
      quantity_available,
      category,
      low_stock_threshold,
      description,
      sku,
    } = req.body;

    // Check if product exists
    const existingProduct = (await executeQuery(
      "SELECT id FROM products WHERE id = ?",
      [id],
    )) as RowDataPacket[];

    if (existingProduct.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const query = `
      UPDATE products 
      SET name = ?, price = ?, quantity_available = ?, category = ?, 
          low_stock_threshold = ?, description = ?, sku = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await executeQuery(query, [
      name,
      price,
      quantity_available,
      category,
      low_stock_threshold,
      description,
      sku,
      id,
    ]);

    // Fetch updated product
    const updatedProduct = (await executeQuery(
      "SELECT * FROM products WHERE id = ?",
      [id],
    )) as Product[];

    res.json({
      success: true,
      message: "Product updated successfully",
      data: updatedProduct[0],
    });
  } catch (error) {
    console.error("Error updating product:", error);

    // Handle duplicate SKU error
    if (error instanceof Error && error.message.includes("Duplicate entry")) {
      return res.status(409).json({
        success: false,
        message: "Product with this SKU already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Delete product
export const deleteProduct: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const existingProduct = (await executeQuery(
      "SELECT id FROM products WHERE id = ?",
      [id],
    )) as RowDataPacket[];

    if (existingProduct.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check if product is referenced in sale_items
    const referencedInSales = (await executeQuery(
      "SELECT COUNT(*) as count FROM sale_items WHERE product_id = ?",
      [id],
    )) as RowDataPacket[];

    if (referencedInSales[0].count > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete product that has been sold. Consider marking it as discontinued instead.",
      });
    }

    await executeQuery("DELETE FROM products WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Get low stock products
export const getLowStockProducts: RequestHandler = async (req, res) => {
  try {
    const query = `
      SELECT 
        id, name, price, quantity_available, quantity_sold, 
        category, low_stock_threshold, description, sku, 
        created_at, updated_at
      FROM products 
      WHERE quantity_available <= low_stock_threshold
      ORDER BY quantity_available ASC
    `;

    const products = (await executeQuery(query)) as Product[];

    res.json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    console.error("Error fetching low stock products:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch low stock products",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Update product quantity (for sales)
export const updateProductQuantity: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity_sold } = req.body;

    if (quantity_sold === undefined || quantity_sold < 0) {
      return res.status(400).json({
        success: false,
        message: "Valid quantity_sold is required",
      });
    }

    // Get current product data
    const productData = (await executeQuery(
      "SELECT quantity_available, quantity_sold FROM products WHERE id = ?",
      [id],
    )) as RowDataPacket[];

    if (productData.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const currentAvailable = productData[0].quantity_available;
    const currentSold = productData[0].quantity_sold;

    // Check if enough stock is available
    if (currentAvailable < quantity_sold) {
      return res.status(400).json({
        success: false,
        message: "Insufficient stock available",
      });
    }

    // Update quantities
    const newAvailable = currentAvailable - quantity_sold;
    const newSold = currentSold + quantity_sold;

    const query = `
      UPDATE products 
      SET quantity_available = ?, quantity_sold = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await executeQuery(query, [newAvailable, newSold, id]);

    // Fetch updated product
    const updatedProduct = (await executeQuery(
      "SELECT * FROM products WHERE id = ?",
      [id],
    )) as Product[];

    res.json({
      success: true,
      message: "Product quantity updated successfully",
      data: updatedProduct[0],
    });
  } catch (error) {
    console.error("Error updating product quantity:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update product quantity",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// Search products
export const searchProducts: RequestHandler = async (req, res) => {
  try {
    const { q, category } = req.query;

    let query = `
      SELECT 
        id, name, price, quantity_available, quantity_sold, 
        category, low_stock_threshold, description, sku, 
        created_at, updated_at
      FROM products 
      WHERE 1=1
    `;

    const params: any[] = [];

    if (q) {
      query += ` AND (name LIKE ? OR description LIKE ? OR sku LIKE ?)`;
      const searchTerm = `%${q}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }

    query += ` ORDER BY name ASC`;

    const products = (await executeQuery(query, params)) as Product[];

    res.json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    console.error("Error searching products:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search products",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
