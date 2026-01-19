const Product = require('../models/Product');
const cacheManager = require('../utils/cacheManager');
const { CACHE_KEYS } = require('../utils/constants');
const logger = require('../utils/logger');

class ProductService {
  /**
   * Create a new product
   * @param {object} productData - Product data
   * @returns {Promise<object>}
   */
  async createProduct(productData) {
    try {
      const product = new Product(productData);
      await product.save();

      // Invalidate list cache after creation
      await this.invalidateListCache();

      logger.info(`Product created: ${product._id}`);
      return product.toObject();
    } catch (error) {
      logger.error(`Error creating product: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all products with pagination
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @returns {Promise<object>} - { products, total, page, limit }
   */
  async getProducts(page, limit) {
    try {
      const skip = (page - 1) * limit;

      const [products, total] = await Promise.all([
        Product.find()
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 })
          .lean(),
        Product.countDocuments(),
      ]);

      logger.info(`Retrieved ${products.length} products (page ${page}, limit ${limit})`);

      return {
        products,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error(`Error fetching products: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get a single product by ID
   * @param {string} id - Product ID
   * @returns {Promise<object|null>}
   */
  async getProductById(id) {
    try {
      const product = await Product.findById(id).lean();

      if (!product) {
        logger.warn(`Product not found: ${id}`);
        return null;
      }

      logger.info(`Retrieved product: ${id}`);
      return product;
    } catch (error) {
      logger.error(`Error fetching product by ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a product
   * @param {string} id - Product ID
   * @param {object} updateData - Data to update
   * @returns {Promise<object|null>}
   */
  async updateProduct(id, updateData) {
    try {
      // Check if SKU is being updated and if it's unique
      if (updateData.sku) {
        const skuExists = await Product.skuExists(updateData.sku, id);
        if (skuExists) {
          const error = new Error('SKU must be unique');
          error.statusCode = 409;
          error.error = 'duplicate_sku';
          throw error;
        }
      }

      const product = await Product.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      ).lean();

      if (!product) {
        logger.warn(`Product not found for update: ${id}`);
        return null;
      }

      // Invalidate specific product cache and list cache
      await this.invalidateProductCache(id);
      await this.invalidateListCache();

      logger.info(`Product updated: ${id}`);
      return product;
    } catch (error) {
      logger.error(`Error updating product: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete a product
   * @param {string} id - Product ID
   * @returns {Promise<boolean>}
   */
  async deleteProduct(id) {
    try {
      const product = await Product.findByIdAndDelete(id);

      if (!product) {
        logger.warn(`Product not found for deletion: ${id}`);
        return false;
      }

      // Invalidate specific product cache and list cache
      await this.invalidateProductCache(id);
      await this.invalidateListCache();

      logger.info(`Product deleted: ${id}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting product: ${error.message}`);
      throw error;
    }
  }

  /**
   * Invalidate cache for a specific product
   * @param {string} id - Product ID
   * @returns {Promise<void>}
   */
  async invalidateProductCache(id) {
    try {
      const cacheKey = CACHE_KEYS.PRODUCT_ITEM(id);
      await cacheManager.delete(cacheKey);
      logger.debug(`Cache invalidated for product: ${id}`);
    } catch (error) {
      logger.error(`Error invalidating product cache: ${error.message}`);
    }
  }

  /**
   * Invalidate all list cache
   * @returns {Promise<void>}
   */
  async invalidateListCache() {
    try {
      const pattern = CACHE_KEYS.PRODUCTS_LIST_PATTERN;
      await cacheManager.invalidatePattern(pattern);
      logger.debug('List cache invalidated');
    } catch (error) {
      logger.error(`Error invalidating list cache: ${error.message}`);
    }
  }

  /**
   * Check if product exists by ID
   * @param {string} id - Product ID
   * @returns {Promise<boolean>}
   */
  async productExists(id) {
    try {
      const product = await Product.findById(id).select('_id').lean();
      return !!product;
    } catch (error) {
      logger.error(`Error checking if product exists: ${error.message}`);
      return false;
    }
  }
}

module.exports = new ProductService();
