const request = require('supertest');
const app = require('../server');
const pool = require('../db');

// Mock the pool to avoid actual database calls in tests
jest.mock('../db');

describe('Product API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('GET /products', () => {
    test('should return all products with default pagination', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Product 1',
            description: 'Description 1',
            price: '29.99',
            stock_quantity: 10,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      });

      pool.query.mockResolvedValueOnce({
        rows: [{ count: '1' }],
      });

      const response = await request(app).get('/products');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination.limit).toBe(10);
      expect(response.body.pagination.offset).toBe(0);
    });

    test('should support pagination with limit and offset', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });
      pool.query.mockResolvedValueOnce({ rows: [{ count: '0' }] });

      const response = await request(app)
        .get('/products')
        .query({ limit: 5, offset: 10 });

      expect(response.status).toBe(200);
      expect(response.body.pagination.limit).toBe(5);
      expect(response.body.pagination.offset).toBe(10);
    });

    test('should support price filtering with minPrice and maxPrice', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 2,
            name: 'Mid-range Product',
            description: 'Description',
            price: '79.99',
            stock_quantity: 20,
          },
        ],
      });

      pool.query.mockResolvedValueOnce({ rows: [{ count: '1' }] });

      const response = await request(app)
        .get('/products')
        .query({ minPrice: 50, maxPrice: 100 });

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
    });

    test('should return 400 for invalid minPrice', async () => {
      const response = await request(app)
        .get('/products')
        .query({ minPrice: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 for invalid maxPrice', async () => {
      const response = await request(app)
        .get('/products')
        .query({ maxPrice: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 for invalid limit', async () => {
      const response = await request(app)
        .get('/products')
        .query({ limit: -1 });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 for invalid offset', async () => {
      const response = await request(app)
        .get('/products')
        .query({ offset: -1 });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /products/:id', () => {
    test('should return a product by valid ID', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            name: 'Product 1',
            description: 'Description 1',
            price: '29.99',
            stock_quantity: 10,
          },
        ],
      });

      const response = await request(app).get('/products/1');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', 1);
      expect(response.body).toHaveProperty('name', 'Product 1');
    });

    test('should return 404 for non-existent product', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app).get('/products/999');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Product not found');
    });

    test('should return 400 for invalid product ID', async () => {
      const response = await request(app).get('/products/invalid');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 for negative product ID', async () => {
      const response = await request(app).get('/products/-1');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /products', () => {
    test('should create a new product with valid data', async () => {
      const newProduct = {
        name: 'New Product',
        description: 'New Description',
        price: 49.99,
        stock_quantity: 15,
      };

      pool.query.mockResolvedValueOnce({
        rows: [{ id: 2, ...newProduct, created_at: new Date(), updated_at: new Date() }],
      });

      const response = await request(app)
        .post('/products')
        .send(newProduct);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message', 'Product created successfully');
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('name', 'New Product');
    });

    test('should return 400 when name is missing', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          description: 'Description',
          price: 49.99,
          stock_quantity: 15,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toMatch(/name/i);
    });

    test('should return 400 when name is empty string', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: '',
          description: 'Description',
          price: 49.99,
          stock_quantity: 15,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 when name is not a string', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: 123,
          description: 'Description',
          price: 49.99,
          stock_quantity: 15,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 when price is missing', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: 'Product',
          description: 'Description',
          stock_quantity: 15,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toMatch(/price/i);
    });

    test('should return 400 when price is negative', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: 'Product',
          description: 'Description',
          price: -10,
          stock_quantity: 15,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 when price is not a number', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: 'Product',
          description: 'Description',
          price: 'expensive',
          stock_quantity: 15,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 when stock_quantity is missing', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: 'Product',
          description: 'Description',
          price: 49.99,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toMatch(/stock/i);
    });

    test('should return 400 when stock_quantity is negative', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: 'Product',
          description: 'Description',
          price: 49.99,
          stock_quantity: -5,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 when stock_quantity is not an integer', async () => {
      const response = await request(app)
        .post('/products')
        .send({
          name: 'Product',
          description: 'Description',
          price: 49.99,
          stock_quantity: 5.5,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should accept product without description', async () => {
      const newProduct = {
        name: 'New Product',
        price: 49.99,
        stock_quantity: 15,
      };

      pool.query.mockResolvedValueOnce({
        rows: [{ id: 2, ...newProduct, description: null, created_at: new Date(), updated_at: new Date() }],
      });

      const response = await request(app)
        .post('/products')
        .send(newProduct);

      expect(response.status).toBe(201);
      expect(response.body.data).toHaveProperty('name', 'New Product');
    });
  });

  describe('PUT /products/:id', () => {
    test('should update an existing product', async () => {
      const updatedData = {
        name: 'Updated Product',
        description: 'Updated Description',
        price: 59.99,
        stock_quantity: 20,
      };

      pool.query.mockResolvedValueOnce({
        rows: [{ id: 1, ...updatedData, created_at: new Date(), updated_at: new Date() }],
      });

      pool.query.mockResolvedValueOnce({
        rows: [{ id: 1, name: 'Old Product' }],
      });

      // Mock in correct order: first existingProduct check, then update
      pool.query.mockClear();
      pool.query.mockResolvedValueOnce({
        rows: [{ id: 1, name: 'Old Product' }],
      });
      pool.query.mockResolvedValueOnce({
        rows: [{ id: 1, ...updatedData, created_at: new Date(), updated_at: new Date() }],
      });

      const response = await request(app)
        .put('/products/1')
        .send(updatedData);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message', 'Product updated successfully');
      expect(response.body.data).toHaveProperty('name', 'Updated Product');
    });

    test('should return 404 when product does not exist', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app)
        .put('/products/999')
        .send({
          name: 'Product',
          description: 'Description',
          price: 49.99,
          stock_quantity: 15,
        });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Product not found');
    });

    test('should return 400 for invalid product ID', async () => {
      const response = await request(app)
        .put('/products/invalid')
        .send({
          name: 'Product',
          description: 'Description',
          price: 49.99,
          stock_quantity: 15,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should validate all fields on update', async () => {
      const response = await request(app)
        .put('/products/1')
        .send({
          name: 'Product',
          description: 'Description',
          price: -10,
          stock_quantity: 15,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /products/:id', () => {
    test('should delete an existing product', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      });

      const response = await request(app).delete('/products/1');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message', 'Product deleted successfully');
      expect(response.body.data).toHaveProperty('id', 1);
    });

    test('should return 404 when product does not exist', async () => {
      pool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app).delete('/products/999');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Product not found');
    });

    test('should return 400 for invalid product ID', async () => {
      const response = await request(app).delete('/products/invalid');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 for negative product ID', async () => {
      const response = await request(app).delete('/products/-1');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Health Check', () => {
    test('should return health status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('message', 'API is running');
    });
  });

  describe('404 Handler', () => {
    test('should return 404 for unknown routes', async () => {
      const response = await request(app).get('/unknown');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Route not found');
    });
  });
});
