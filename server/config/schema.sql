-- Em & Essence Cosmetics Database Schema
-- MySQL Database Schema for the cosmetics retail management system

-- Create database (run this separately if needed)
-- CREATE DATABASE IF NOT EXISTS em_essence_cosmetics;
-- USE em_essence_cosmetics;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role ENUM('admin', 'cashier') DEFAULT 'cashier',
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table for inventory management
CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity_available INT NOT NULL DEFAULT 0,
    quantity_sold INT NOT NULL DEFAULT 0,
    category VARCHAR(100) NOT NULL,
    low_stock_threshold INT DEFAULT 10,
    description TEXT,
    sku VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_sku (sku)
);

-- Customers table for customer management
CREATE TABLE IF NOT EXISTS customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    date_joined TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_purchase TIMESTAMP NULL,
    total_spent DECIMAL(12, 2) DEFAULT 0.00,
    total_orders INT DEFAULT 0,
    status ENUM('active', 'inactive') DEFAULT 'active',
    tier ENUM('bronze', 'silver', 'gold', 'platinum') DEFAULT 'bronze',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_status (status),
    INDEX idx_tier (tier)
);

-- Sales table for transaction records
CREATE TABLE IF NOT EXISTS sales (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT,
    cashier_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('cash', 'card', 'transfer') DEFAULT 'cash',
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('completed', 'refunded', 'pending') DEFAULT 'completed',
    notes TEXT,
    offline_id VARCHAR(100), -- For offline sales sync
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (cashier_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_customer_id (customer_id),
    INDEX idx_cashier_id (cashier_id),
    INDEX idx_transaction_date (transaction_date),
    INDEX idx_status (status),
    INDEX idx_offline_id (offline_id)
);

-- Sale items table for detailed transaction records
CREATE TABLE IF NOT EXISTS sale_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sale_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_sale_id (sale_id),
    INDEX idx_product_id (product_id)
);

-- Customer loyalty points table
CREATE TABLE IF NOT EXISTS loyalty_points (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    points_earned INT NOT NULL DEFAULT 0,
    points_used INT NOT NULL DEFAULT 0,
    points_balance INT NOT NULL DEFAULT 0,
    transaction_type ENUM('earned', 'redeemed', 'expired') NOT NULL,
    reference_id INT, -- Reference to sale_id or other transaction
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_customer_id (customer_id),
    INDEX idx_transaction_type (transaction_type)
);

-- Audit log for tracking changes
CREATE TABLE IF NOT EXISTS audit_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_name VARCHAR(100) NOT NULL,
    record_id INT NOT NULL,
    action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON,
    new_values JSON,
    user_id INT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_table_name (table_name),
    INDEX idx_record_id (record_id),
    INDEX idx_action (action),
    INDEX idx_timestamp (timestamp)
);

-- Insert default admin user (password should be hashed in real implementation)
INSERT IGNORE INTO users (name, email, role, password_hash) VALUES 
('Admin User', 'admin@emessence.com', 'admin', '$2b$10$defaulthashedpassword'),
('Cashier User', 'cashier@emessence.com', 'cashier', '$2b$10$defaulthashedpassword');

-- Insert sample products
INSERT IGNORE INTO products (id, name, price, quantity_available, quantity_sold, category, low_stock_threshold, description, sku) VALUES 
(1, 'Luxury Lipstick - Ruby Red', 13500.00, 25, 27, 'Lipstick', 10, 'Premium quality lipstick with long-lasting formula', 'LL-RR-001'),
(2, 'Glow Foundation - Medium', 16500.00, 18, 18, 'Foundation', 8, 'Full coverage foundation for medium skin tones', 'GF-MED-002'),
(3, 'Sparkle Eyeshadow Palette', 26700.00, 12, 12, 'Eyeshadow', 5, '12-color eyeshadow palette with shimmer and matte finishes', 'SEP-001'),
(4, 'Radiance Serum', 36000.00, 30, 8, 'Skincare', 5, 'Anti-aging serum with vitamin C and hyaluronic acid', 'RS-VIT-003'),
(5, 'Luxury Lipstick Set', 59700.00, 15, 6, 'Set', 8, 'Set of 5 luxury lipsticks in popular shades', 'LLS-SET-004'),
(6, 'Crystal Highlighter', 20400.00, 35, 14, 'Highlighter', 10, 'Illuminating highlighter for natural glow', 'CH-ILL-005');

-- Insert sample customers
INSERT IGNORE INTO customers (id, name, email, phone, address, total_spent, total_orders, tier, notes) VALUES 
(1, 'Sarah Johnson', 'sarah.johnson@email.com', '+234 802 123 4567', '123 Victoria Island, Lagos', 285500.00, 12, 'gold', 'Preferred customer, loves luxury lipsticks'),
(2, 'Emma Wilson', 'emma.wilson@email.com', '+234 813 987 6543', '456 Lekki Phase 1, Lagos', 167800.00, 8, 'silver', 'Interested in skincare products'),
(3, 'Lisa Brown', 'lisa.brown@email.com', '+234 705 456 7890', '789 Ikeja, Lagos', 425600.00, 18, 'platinum', 'VIP customer, bulk buyer for events'),
(4, 'Maria Garcia', 'maria.garcia@email.com', '+234 816 234 5678', '321 Surulere, Lagos', 89200.00, 4, 'bronze', ''),
(5, 'Jennifer Davis', 'jennifer.davis@email.com', '+234 904 567 8901', '654 Ajah, Lagos', 198300.00, 9, 'silver', 'Makeup artist, professional discount applied');

-- Update customer tiers based on spending (this would be automated in the application)
UPDATE customers SET tier = 'platinum' WHERE total_spent >= 400000;
UPDATE customers SET tier = 'gold' WHERE total_spent >= 200000 AND total_spent < 400000;
UPDATE customers SET tier = 'silver' WHERE total_spent >= 100000 AND total_spent < 200000;
UPDATE customers SET tier = 'bronze' WHERE total_spent < 100000;
