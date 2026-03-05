const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function seedDatabase() {
  const client = await pool.connect();
  try {
    console.log('Seeding database with sample data...');

    // Read seed file
    const seedPath = path.join(__dirname, 'seed.sql');
    const seedData = fs.readFileSync(seedPath, 'utf8');

    // Clear existing data
    await client.query('DELETE FROM products');
    console.log('✓ Cleared existing product data');

    // Execute seed
    await client.query(seedData);
    console.log('✓ Database seeded successfully with sample products');

    // Show total count
    const result = await client.query('SELECT COUNT(*) FROM products');
    console.log(`✓ Total products: ${result.rows[0].count}`);

    await client.end();
    await pool.end();
  } catch (err) {
    console.error('Error seeding database:', err.message);
    await client.end();
    await pool.end();
    process.exit(1);
  }
}

seedDatabase();
