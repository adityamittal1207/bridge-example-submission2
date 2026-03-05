// Validation middleware for product data
const validateProduct = (req, res, next) => {
  const { name, description, price, stock_quantity } = req.body;

  // Check required fields
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Product name is required and must be a string' });
  }

  if (name.trim().length === 0) {
    return res.status(400).json({ error: 'Product name cannot be empty' });
  }

  if (typeof price !== 'number' || price < 0) {
    return res.status(400).json({ error: 'Price must be a non-negative number' });
  }

  if (typeof stock_quantity !== 'number' || stock_quantity < 0) {
    return res.status(400).json({ error: 'Stock quantity must be a non-negative number' });
  }

  if (stock_quantity !== Math.floor(stock_quantity)) {
    return res.status(400).json({ error: 'Stock quantity must be an integer' });
  }

  // Optional field validation
  if (description !== undefined && typeof description !== 'string') {
    return res.status(400).json({ error: 'Description must be a string' });
  }

  next();
};

module.exports = { validateProduct };
