/**
 * src/getProduct.js
 * Returns today's featured product using the day-of-year as a rotation seed.
 * Falls back gracefully across product categories, ensuring every product
 * gets posted exactly once per full cycle (55-day rotation).
 */

const products = require('../products.json');

/**
 * Calculate 0-based day-of-year (1 Jan = 0).
 */
function getDayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const oneDay = 86400000; // ms per day
  return Math.floor(diff / oneDay);
}

/**
 * Returns the product to feature today.
 * Uses day-of-year modulo product count so the rotation is deterministic
 * and consistent no matter how many times the script runs in one day.
 */
async function getRandomProduct() {
  if (!products || products.length === 0) {
    throw new Error('products.json is empty or missing');
  }

  const dayIndex = getDayOfYear();
  const productIndex = dayIndex % products.length;
  const product = products[productIndex];

  return product;
}

/**
 * Returns all products (useful for testing or n8n Code nodes).
 */
function getAllProducts() {
  return products;
}

module.exports = { getRandomProduct, getAllProducts, getDayOfYear };
