# Quick Start Guide

## Prerequisites
- Node.js v14+
- PostgreSQL 12+
- npm

## Installation Steps (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Create PostgreSQL Database
```bash
psql -U postgres

CREATE DATABASE products_db;

\q
```

### 3. Initialize Database Schema
```bash
npm run db:setup
```

### 4. Seed Sample Data (Optional)
```bash
npm run db:seed
```

### 5. Start the Server
```bash
npm start
```

Server runs at: **http://localhost:3000**

## Testing the API

### Via cURL

**Create a product:**
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "description": "A test product",
    "price": 29.99,
    "stock_quantity": 10
  }'
```

**Get all products:**
```bash
curl http://localhost:3000/products
```

**Get specific product:**
```bash
curl http://localhost:3000/products/1
```

**Update product:**
```bash
curl -X PUT http://localhost:3000/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Product",
    "description": "Updated description",
    "price": 39.99,
    "stock_quantity": 15
  }'
```

**Delete product:**
```bash
curl -X DELETE http://localhost:3000/products/1
```

## Run Tests

```bash
npm test
```

## Available Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start with auto-reload |
| `npm test` | Run test suite |
| `npm run test:watch` | Run tests in watch mode |
| `npm run db:setup` | Initialize database schema |
| `npm run db:seed` | Populate sample data |

## Troubleshooting

**PostgreSQL connection failed?**
- Check PostgreSQL is running: `brew services list` (macOS)
- Verify credentials in `.env` file
- Ensure `products_db` database exists

**Port 3000 already in use?**
- Change `PORT` in `.env` to a different port (e.g., 3001)

**Database errors?**
- Run: `npm run db:setup` to reinitialize
- Check `.env` database credentials match your PostgreSQL setup
