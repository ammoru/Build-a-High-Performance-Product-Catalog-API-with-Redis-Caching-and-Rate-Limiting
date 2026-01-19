const express = require('express');
const productController = require('../controllers/productController');
const productsRouter = require('./products');

const router = express.Router();

/**
 * Health check endpoint
 */
router.get('/health', productController.health.bind(productController));

/**
 * Products routes
 */
router.use('/products', productsRouter);

module.exports = router;
