const mongoose = require('mongoose');
const environment = require('../config/environment');
const Product = require('../models/Product');
const logger = require('../utils/logger');

const SAMPLE_PRODUCTS = [
  {
    name: 'Wireless Headphones Pro',
    description: 'High-quality wireless headphones with noise cancellation',
    price: 199.99,
    category: 'Electronics',
    sku: 'WHP-001',
    stock: 45,
  },
  {
    name: 'USB-C Cable 2m',
    description: 'Durable USB-C cable with fast charging support',
    price: 12.99,
    category: 'Accessories',
    sku: 'USB-002',
    stock: 150,
  },
  {
    name: '4K Webcam',
    description: 'Professional 4K webcam for streaming and video calls',
    price: 89.99,
    category: 'Electronics',
    sku: 'WEBCAM-001',
    stock: 32,
  },
  {
    name: 'Mechanical Keyboard RGB',
    description: 'Gaming mechanical keyboard with RGB backlighting',
    price: 129.99,
    category: 'Gaming',
    sku: 'MECH-KB-001',
    stock: 28,
  },
  {
    name: 'Ergonomic Mouse',
    description: 'Comfortable ergonomic mouse for long work sessions',
    price: 49.99,
    category: 'Accessories',
    sku: 'MOUSE-001',
    stock: 67,
  },
  {
    name: 'Laptop Stand Aluminum',
    description: 'Adjustable aluminum laptop stand for better ergonomics',
    price: 34.99,
    category: 'Accessories',
    sku: 'STAND-001',
    stock: 92,
  },
  {
    name: 'External SSD 1TB',
    description: 'Ultra-fast external SSD with 1TB capacity',
    price: 99.99,
    category: 'Storage',
    sku: 'SSD-1TB-001',
    stock: 56,
  },
  {
    name: 'USB Hub 7-Port',
    description: 'High-speed USB 3.0 hub with 7 ports',
    price: 29.99,
    category: 'Accessories',
    sku: 'USB-HUB-001',
    stock: 110,
  },
  {
    name: 'Monitor Arm Desk Mount',
    description: 'Adjustable monitor arm mount for up to 32 inches',
    price: 59.99,
    category: 'Accessories',
    sku: 'MONITOR-ARM-001',
    stock: 40,
  },
  {
    name: 'Phone Charger Fast 65W',
    description: 'Fast charging adapter supporting multiple devices',
    price: 44.99,
    category: 'Accessories',
    sku: 'CHARGER-65W-001',
    stock: 135,
  },
  {
    name: 'Blue Light Glasses',
    description: 'Anti-blue light glasses for computer use',
    price: 39.99,
    category: 'Accessories',
    sku: 'BL-GLASS-001',
    stock: 73,
  },
  {
    name: 'Wireless Mouse Pro',
    description: 'Advanced wireless mouse with precision tracking',
    price: 59.99,
    category: 'Accessories',
    sku: 'MOUSE-WIRELESS-001',
    stock: 54,
  },
];

class ProductSeeder {
  async seed() {
    try {
      // Only seed if database is not yet connected
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(environment.mongodbUri, {
          retryWrites: true,
          w: 'majority',
          maxPoolSize: 10,
          minPoolSize: 2,
        });
      }

      const existingCount = await Product.countDocuments();

      if (existingCount > 0) {
        logger.info(`Database already has ${existingCount} products. Skipping seed.`);
        return;
      }

      await Product.insertMany(SAMPLE_PRODUCTS);
      logger.info(`Database seeded with ${SAMPLE_PRODUCTS.length} products`);
    } catch (error) {
      // If it's a duplicate key error, it's okay - the data exists
      if (error.code === 11000) {
        logger.info('Database already seeded (duplicate key error)');
        return;
      }
      logger.error(`Error seeding database: ${error.message}`);
      // Don't throw - seeding failures shouldn't stop app startup
    }
  }
}

module.exports = new ProductSeeder();
