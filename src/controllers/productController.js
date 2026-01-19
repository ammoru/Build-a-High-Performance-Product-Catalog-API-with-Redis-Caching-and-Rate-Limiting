const productService = require('../services/productService');
const cacheManager = require('../utils/cacheManager');
const ResponseFormatter = require('../utils/responses');
const { CACHE_KEYS, HTTP_STATUS, VALIDATION_MESSAGES, PAGINATION } = require('../utils/constants');
const logger = require('../utils/logger');

class ProductController {
  /**
   * Create a new product
   * POST /api/products
   */
  async createProduct(req, res, next) {
    try {
      const { name, description, price, category, sku, stock } = req.body;

      const product = await productService.createProduct({
        name,
        description,
        price,
        category,
        sku,
        stock,
      });

      const response = ResponseFormatter.success(
        product,
        'Product created successfully',
        HTTP_STATUS.CREATED
      );

      res.status(HTTP_STATUS.CREATED).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all products with pagination
   * GET /api/products?page=1&limit=10
   */
  async getProducts(req, res, next) {
    try {
      let { page, limit } = req.query;

      // Set defaults and validate
      page = page ? parseInt(page, 10) : PAGINATION.DEFAULT_PAGE;
      limit = limit ? parseInt(limit, 10) : PAGINATION.DEFAULT_LIMIT;

      // Ensure valid values
      page = Math.max(1, page);
      limit = Math.min(limit, PAGINATION.MAX_LIMIT);

      // Check cache first
      const cacheKey = CACHE_KEYS.PRODUCTS_LIST(page, limit);
      const cachedData = await cacheManager.get(cacheKey);

      if (cachedData) {
        logger.debug(`Returning cached products list: page ${page}, limit ${limit}`);
        const response = ResponseFormatter.paginated(
          cachedData.products,
          cachedData.total,
          page,
          limit,
          'Products retrieved successfully (from cache)'
        );
        return res.status(HTTP_STATUS.OK).json(response);
      }

      const result = await productService.getProducts(page, limit);

      // Cache the result
      await cacheManager.set(cacheKey, result, 300); // Cache for 5 minutes

      const response = ResponseFormatter.paginated(
        result.products,
        result.total,
        page,
        limit,
        'Products retrieved successfully'
      );

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single product by ID
   * GET /api/products/{id}
   */
  async getProductById(req, res, next) {
    try {
      const { id } = req.params;

      // Check cache first
      const cacheKey = CACHE_KEYS.PRODUCT_ITEM(id);
      const cachedProduct = await cacheManager.get(cacheKey);

      if (cachedProduct) {
        logger.debug(`Returning cached product: ${id}`);
        const response = ResponseFormatter.success(
          cachedProduct,
          'Product retrieved successfully (from cache)'
        );
        return res.status(HTTP_STATUS.OK).json(response);
      }

      const product = await productService.getProductById(id);

      if (!product) {
        const response = ResponseFormatter.error(
          'not_found',
          VALIDATION_MESSAGES.ID_NOT_FOUND,
          HTTP_STATUS.NOT_FOUND
        );
        return res.status(HTTP_STATUS.NOT_FOUND).json(response);
      }

      // Cache the result
      await cacheManager.set(cacheKey, product, 900); // Cache for 15 minutes

      const response = ResponseFormatter.success(
        product,
        'Product retrieved successfully'
      );

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a product
   * PUT /api/products/{id}
   */
  async updateProduct(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = {};

      // Only include provided fields
      if (req.body.name !== undefined) updateData.name = req.body.name;
      if (req.body.description !== undefined) updateData.description = req.body.description;
      if (req.body.price !== undefined) updateData.price = req.body.price;
      if (req.body.category !== undefined) updateData.category = req.body.category;
      if (req.body.sku !== undefined) updateData.sku = req.body.sku;
      if (req.body.stock !== undefined) updateData.stock = req.body.stock;

      const product = await productService.updateProduct(id, updateData);

      if (!product) {
        const response = ResponseFormatter.error(
          'not_found',
          VALIDATION_MESSAGES.ID_NOT_FOUND,
          HTTP_STATUS.NOT_FOUND
        );
        return res.status(HTTP_STATUS.NOT_FOUND).json(response);
      }

      const response = ResponseFormatter.success(
        product,
        'Product updated successfully'
      );

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a product
   * DELETE /api/products/{id}
   */
  async deleteProduct(req, res, next) {
    try {
      const { id } = req.params;

      const deleted = await productService.deleteProduct(id);

      if (!deleted) {
        const response = ResponseFormatter.error(
          'not_found',
          VALIDATION_MESSAGES.ID_NOT_FOUND,
          HTTP_STATUS.NOT_FOUND
        );
        return res.status(HTTP_STATUS.NOT_FOUND).json(response);
      }

      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (error) {
      next(error);
    }
  }

  /**
   * Health check endpoint
   * GET /health
   */
  async health(req, res) {
    const response = ResponseFormatter.success(
      { status: 'ok' },
      'Service is healthy'
    );
    res.status(HTTP_STATUS.OK).json(response);
  }
}

module.exports = new ProductController();
