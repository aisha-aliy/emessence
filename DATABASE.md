# Em & Essence Cosmetics - Database Implementation

This document describes the SQL database implementation for the Em & Essence Cosmetics retail management system.

## 🗄️ Database Schema

### Tables Overview

1. **users** - Authentication and user management
2. **products** - Inventory and product catalog
3. **customers** - Customer relationship management
4. **sales** - Transaction records
5. **sale_items** - Detailed transaction line items
6. **loyalty_points** - Customer loyalty program (future)
7. **audit_log** - Change tracking and auditing

### Detailed Schema

#### Users Table

```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role ENUM('admin', 'cashier') DEFAULT 'cashier',
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Products Table

```sql
CREATE TABLE products (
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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Customers Table

```sql
CREATE TABLE customers (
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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Sales Table

```sql
CREATE TABLE sales (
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
    FOREIGN KEY (cashier_id) REFERENCES users(id) ON DELETE RESTRICT
);
```

#### Sale Items Table

```sql
CREATE TABLE sale_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sale_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);
```

## 🔌 API Endpoints

### Products API

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/search?q=term` - Search products
- `GET /api/products/low-stock` - Get low stock products
- `PATCH /api/products/:id/quantity` - Update product quantity

### Customers API

- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer
- `GET /api/customers/:id/purchases` - Get customer purchase history
- `GET /api/customers/analytics` - Get customer analytics
- `POST /api/customers/bulk-import` - Bulk import customers
- `PATCH /api/customers/:id/spending` - Update customer spending

### Sales API

- `GET /api/sales` - Get all sales
- `GET /api/sales/:id` - Get sale by ID
- `POST /api/sales` - Create new sale
- `PATCH /api/sales/:id/refund` - Refund sale
- `GET /api/sales/analytics` - Get sales analytics
- `POST /api/sales/sync` - Sync offline sales

## 🚀 Setup Instructions

### Prerequisites

- MySQL 5.7+ or MySQL 8.0+
- Node.js 16+
- npm or yarn

### Quick Setup

1. **Run the setup script:**

   ```bash
   npm run setup:db
   ```

2. **Configure your database:**

   - Edit the `.env` file with your MySQL credentials
   - Create the database: `CREATE DATABASE em_essence_cosmetics;`

3. **Start the application:**
   ```bash
   npm run dev
   ```

The server will automatically:

- Test database connection
- Create all tables
- Insert sample data
- Start the API server

### Manual Setup

1. **Create environment file:**

   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` with your database credentials:**

   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=em_essence_cosmetics
   DB_PORT=3306
   ```

3. **Initialize database:**
   ```bash
   npm run db:init
   ```

## 📊 Database Features

### Transaction Safety

- All sales operations use database transactions
- Automatic rollback on errors
- Consistent inventory updates

### Data Integrity

- Foreign key constraints
- Unique constraints for emails and SKUs
- Proper data types and validation

### Performance Optimization

- Indexed columns for fast queries
- Efficient query patterns
- Connection pooling

### Audit Trail

- Automatic timestamps on all records
- Change tracking capabilities
- Soft delete options where appropriate

## 🔍 Query Examples

### Get sales summary for today:

```sql
SELECT
    COUNT(*) as transactions,
    SUM(total_amount) as revenue,
    AVG(total_amount) as avg_sale
FROM sales
WHERE DATE(transaction_date) = CURDATE()
AND status = 'completed';
```

### Get top customers by spending:

```sql
SELECT name, email, total_spent, total_orders, tier
FROM customers
ORDER BY total_spent DESC
LIMIT 10;
```

### Get low stock products:

```sql
SELECT name, quantity_available, low_stock_threshold
FROM products
WHERE quantity_available <= low_stock_threshold
ORDER BY quantity_available ASC;
```

### Get sales with customer details:

```sql
SELECT
    s.id, s.total_amount, s.transaction_date,
    c.name as customer_name, c.email,
    u.name as cashier_name
FROM sales s
LEFT JOIN customers c ON s.customer_id = c.id
JOIN users u ON s.cashier_id = u.id
ORDER BY s.transaction_date DESC;
```

## 🔒 Security Features

- Environment variable configuration
- SQL injection prevention with parameterized queries
- Input validation and sanitization
- Proper foreign key constraints
- Role-based access control ready

## 📈 Analytics & Reporting

The database supports comprehensive analytics:

- Sales performance metrics
- Customer behavior analysis
- Inventory management insights
- Revenue tracking and forecasting
- Product performance analysis

## 🔄 Backup & Recovery

Recommended backup strategies:

- Daily automated backups
- Transaction log backups
- Point-in-time recovery capability
- Database replication for high availability

## 🌐 Production Deployment

For production deployment, consider:

- Managed database services (PlanetScale, Railway, AWS RDS)
- SSL/TLS encryption
- Connection pooling optimization
- Database monitoring and alerting
- Regular maintenance and updates

## 📞 Support

For database-related issues:

1. Check the database connection with: `GET /api/db-status`
2. Review server logs for error details
3. Verify database credentials in `.env`
4. Ensure MySQL service is running
5. Check database permissions

The database implementation provides a solid foundation for the Em & Essence Cosmetics retail management system with room for future enhancements and scaling.
