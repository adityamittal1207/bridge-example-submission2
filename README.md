# Product Management API

A simple RESTful API for managing products in an e-commerce marketplace. Built with Node.js, Express, and PostgreSQL.

## Features

- **Full CRUD Operations**: Create, read, update, and delete products
- **Input Validation**: Comprehensive validation for product data
- **Error Handling**: Proper HTTP status codes and error messages
- **Pagination**: Retrieve products with configurable limit and offset
- **Filtering**: Filter products by price range (minPrice, maxPrice)
- **Database**: PostgreSQL with proper schema and indexing
- **Sample Data**: Includes seed script with 10 sample products

## Prerequisites

- **Node.js** (v14 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** (comes with Node.js)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

#### Create PostgreSQL Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE products_db;

# Exit psql
\q
```

#### Alternative: Using PostgreSQL GUI

If you have pgAdmin or another PostgreSQL client, create a database named `products_db`.

### 3. Configure Environment Variables

The `.env` file is already configured with default values. Modify if needed:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=products_db
DB_USER=postgres
DB_PASSWORD=postgres
PORT=3000
NODE_ENV=development
```

### 4. Initialize Database Schema

```bash
npm run db:setup
```

This creates the `products` table with the required fields and indexes.

### 5. Seed Sample Data (Optional)

```bash
npm run db:seed
```

This populates the database with 10 sample products for testing.

### 6. Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### Base URL
```
http://localhost:3000
```

### 1. Get All Products

**Endpoint**: `GET /products`

**Query Parameters**:
- `limit` (optional, default: 10) - Number of products per page
- `offset` (optional, default: 0) - Number of products to skip
- `minPrice` (optional) - Minimum price filter
- `maxPrice` (optional) - Maximum price filter

**Example Requests**:
```bash
# Get first 10 products
curl http://localhost:3000/products

# Get next 10 products
curl http://localhost:3000/products?limit=10&offset=10

# Filter by price range
curl http://localhost:3000/products?minPrice=50&maxPrice=150

# Combine pagination and filtering
curl http://localhost:3000/products?limit=5&offset=0&minPrice=20&maxPrice=100
```

**Response** (200 OK):
```json
{
  "data": [
    {
      "id": 1,
      "name": "Wireless Bluetooth Headphones",
      "description": "High-quality wireless headphones with noise cancellation",
      "price": "79.99",
      "stock_quantity": 50,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 10,
    "limit": 10,
    "offset": 0,
    "hasMore": false
  }
}
```

### 2. Get Product by ID

**Endpoint**: `GET /products/:id`

**Example Request**:
```bash
curl http://localhost:3000/products/1
```

**Response** (200 OK):
```json
{
  "id": 1,
  "name": "Wireless Bluetooth Headphones",
  "description": "High-quality wireless headphones with noise cancellation",
  "price": "79.99",
  "stock_quantity": 50,
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```

**Response** (404 Not Found):
```json
{
  "error": "Product not found"
}
```

### 3. Create Product

**Endpoint**: `POST /products`

**Request Body**:
```json
{
  "name": "Product Name",
  "description": "Product description (optional)",
  "price": 99.99,
  "stock_quantity": 10
}
```

**Validation Rules**:
- `name` (required): Must be a non-empty string
- `price` (required): Must be a non-negative number
- `stock_quantity` (required): Must be a non-negative integer
- `description` (optional): Must be a string if provided

**Example Request**:
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Product",
    "description": "A great new product",
    "price": 49.99,
    "stock_quantity": 20
  }'
```

**Response** (201 Created):
```json
{
  "message": "Product created successfully",
  "data": {
    "id": 11,
    "name": "New Product",
    "description": "A great new product",
    "price": "49.99",
    "stock_quantity": 20,
    "created_at": "2024-01-15T11:00:00.000Z",
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

**Response** (400 Bad Request):
```json
{
  "error": "Product name is required and must be a string"
}
```

### 4. Update Product

**Endpoint**: `PUT /products/:id`

**Request Body**: Same as Create Product (all fields required)

**Example Request**:
```bash
curl -X PUT http://localhost:3000/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Product Name",
    "description": "Updated description",
    "price": 89.99,
    "stock_quantity": 30
  }'
```

**Response** (200 OK):
```json
{
  "message": "Product updated successfully",
  "data": {
    "id": 1,
    "name": "Updated Product Name",
    "description": "Updated description",
    "price": "89.99",
    "stock_quantity": 30,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T11:05:00.000Z"
  }
}
```

### 5. Delete Product

**Endpoint**: `DELETE /products/:id`

**Example Request**:
```bash
curl -X DELETE http://localhost:3000/products/1
```

**Response** (200 OK):
```json
{
  "message": "Product deleted successfully",
  "data": {
    "id": 1
  }
}
```

## HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Validation error or invalid input |
| 404 | Not Found - Product not found |
| 500 | Internal Server Error - Server error |

## Testing

Run the test suite:

```bash
npm test
```

Or run tests in watch mode:

```bash
npm run test:watch
```

## Project Structure

```
product-api/
├── db/
│   ├── schema.sql       # Database schema definition
│   ├── seed.sql         # Sample product data
│   ├── setup.js         # Database initialization script
│   └── seed.js          # Data seeding script
├── middleware/
│   └── validation.js    # Input validation middleware
├── routes/
│   └── products.js      # Product API routes
├── __tests__/
│   └── products.test.js # API tests
├── .env                 # Environment variables
├── .gitignore           # Git ignore rules
├── db.js                # Database connection pool
├── server.js            # Express server setup
├── package.json         # Project dependencies
└── README.md            # This file
```

## Database Schema

```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Features Implemented

### Must-Have Requirements ✓
- [x] Node.js application using Express
- [x] PostgreSQL database with products table
- [x] POST /products - Create product
- [x] GET /products - List all products
- [x] GET /products/:id - Get specific product
- [x] PUT /products/:id - Update product
- [x] DELETE /products/:id - Delete product
- [x] Appropriate HTTP status codes and error messages
- [x] Input validation for name, price, and stock_quantity
- [x] README with setup instructions

### Nice-to-Have Features ✓
- [x] Pagination support (limit, offset, hasMore)
- [x] Filtering options (minPrice, maxPrice)
- [x] Unit tests for API endpoints
- [x] Database indexes for performance
- [x] Timestamp tracking (created_at, updated_at)
- [x] Health check endpoint

## Error Handling

The API handles various error scenarios:

- **Validation Errors**: Returns 400 with specific error message
- **Not Found**: Returns 404 when product doesn't exist
- **Server Errors**: Returns 500 with generic error message
- **Invalid Database Operations**: Returns 500 with error details

## Performance Considerations

- Database indexes on `id`, `price`, and `name` for fast queries
- Connection pooling with pg for efficient database connections
- Pagination to limit data transfer
- Proper parameter binding to prevent SQL injection

## Troubleshooting

### Database Connection Error
1. Ensure PostgreSQL is running
2. Check credentials in `.env` file
3. Verify database `products_db` exists

### Port Already in Use
Change `PORT` in `.env` file to an available port

### Permission Denied on Setup Scripts
```bash
chmod +x db/setup.js
chmod +x db/seed.js
```

## Future Enhancements

- Authentication and authorization
- Product categories and tags
- Customer reviews and ratings
- Inventory tracking and alerts
- Order management system
- Advanced search and filtering
- API rate limiting
- Comprehensive logging

## License

ISC

## Author

Your Name

---

**Happy coding!** 🚀
