const express = require('express');
const pool = require('../db');
const { validateProduct } = require('../middleware/validation');

const router = express.Router();

// GET /products - Get all products with optional pagination and filtering
router.get('/', async (req, res) => {
  try {
    const { limit = 10, offset = 0, minPrice, maxPrice } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    // Add price filtering if provided
    if (minPrice !== undefined) {
      const parsedMinPrice = parseFloat(minPrice);
      if (isNaN(parsedMinPrice)) {
        return res.status(400).json({ error: 'minPrice must be a valid number' });
      }
      query += ' AND price >= $' + (params.length + 1);
      params.push(parsedMinPrice);
    }

    if (maxPrice !== undefined) {
      const parsedMaxPrice = parseFloat(maxPrice);
      if (isNaN(parsedMaxPrice)) {
        return res.status(400).json({ error: 'maxPrice must be a valid number' });
      }
      query += ' AND price <= $' + (params.length + 1);
      params.push(parsedMaxPrice);
    }

    // Add sorting and pagination
    query += ' ORDER BY id ASC';
    const parsedLimit = parseInt(limit);
    const parsedOffset = parseInt(offset);

    if (isNaN(parsedLimit) || parsedLimit < 1) {
      return res.status(400).json({ error: 'limit must be a positive integer' });
    }

    if (isNaN(parsedOffset) || parsedOffset < 0) {
      return res.status(400).json({ error: 'offset must be a non-negative integer' });
    }

    query += ' LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(parsedLimit, parsedOffset);

    const result = await pool.query(query, params);

    // Get total count for pagination metadata
    let countQuery = 'SELECT COUNT(*) FROM products WHERE 1=1';
    const countParams = [];

    if (minPrice !== undefined) {
      countQuery += ' AND price >= $' + (countParams.length + 1);
      countParams.push(parseFloat(minPrice));
    }

    if (maxPrice !== undefined) {
      countQuery += ' AND price <= $' + (countParams.length + 1);
      countParams.push(parseFloat(maxPrice));
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.status(200).json({
      data: result.rows,
      pagination: {
        total,
        limit: parsedLimit,
        offset: parsedOffset,
        hasMore: parsedOffset + parsedLimit < total,
      },
    });
  } catch (err) {
    console.error('Error fetching products:', err.message);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /products/:id - Get a specific product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id) || id < 1) {
      return res.status(400).json({ error: 'Product ID must be a positive integer' });
    }

    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching product:', err.message);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// POST /products - Create a new product
router.post('/', validateProduct, async (req, res) => {
  try {
    const { name, description, price, stock_quantity } = req.body;

    const result = await pool.query(
      'INSERT INTO products (name, description, price, stock_quantity) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, description || null, price, stock_quantity]
    );

    res.status(201).json({
      message: 'Product created successfully',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('Error creating product:', err.message);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PUT /products/:id - Update an existing product
router.put('/:id', validateProduct, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock_quantity } = req.body;

    if (isNaN(id) || id < 1) {
      return res.status(400).json({ error: 'Product ID must be a positive integer' });
    }

    // Check if product exists
    const existingProduct = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (existingProduct.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const result = await pool.query(
      'UPDATE products SET name = $1, description = $2, price = $3, stock_quantity = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
      [name, description || null, price, stock_quantity, id]
    );

    res.status(200).json({
      message: 'Product updated successfully',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('Error updating product:', err.message);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE /products/:id - Delete a product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id) || id < 1) {
      return res.status(400).json({ error: 'Product ID must be a positive integer' });
    }

    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({
      message: 'Product deleted successfully',
      data: { id: result.rows[0].id },
    });
  } catch (err) {
    console.error('Error deleting product:', err.message);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
