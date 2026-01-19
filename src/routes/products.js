const express = require('express');
const productController = require('../controllers/productController');
const {
  validateProductBody,
  validateProductUpdate,
  validateProductId,
  validatePagination,
  handleValidationErrors,
} = require('../middleware/validator');

const router = express.Router();

/**
 * POST /api/products
 * Create a new product
 */
router.post(
  '/',
  validateProductBody,
  handleValidationErrors,
  productController.createProduct.bind(productController)
);

/**
 * GET /api/products
 * Get all products with pagination
 */
router.get(
  '/',
  validatePagination,
  handleValidationErrors,
  productController.getProducts.bind(productController)
);

/**
 * GET /api/products/:id
 * Get a single product by ID
 */
router.get(
  '/:id',
  validateProductId,
  handleValidationErrors,
  productController.getProductById.bind(productController)
);

/**
 * PUT /api/products/:id
 * Update a product
 */
router.put(
  '/:id',
  validateProductId,
  handleValidationErrors,
  validateProductUpdate,
  handleValidationErrors,
  productController.updateProduct.bind(productController)
);

/**
 * DELETE /api/products/:id
 * Delete a product
 */
router.delete(
  '/:id',
  validateProductId,
  handleValidationErrors,
  productController.deleteProduct.bind(productController)
);

module.exports = router;
