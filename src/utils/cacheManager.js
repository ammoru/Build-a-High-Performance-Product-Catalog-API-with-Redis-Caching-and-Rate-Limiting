const redis = require('../config/redis');
const logger = require('./logger');

class CacheManager {
  /**
   * Get value from cache
   * @param {string} key - Cache key
   * @returns {Promise<any|null>}
   */
  async get(key) {
    try {
      const data = await redis.get(key);
      if (data) {
        logger.debug(`Cache hit: ${key}`);
        return JSON.parse(data);
      }
      logger.debug(`Cache miss: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache get error for key ${key}: ${error.message}`);
      return null;
    }
  }

  /**
   * Set value in cache with TTL
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   * @param {number} ttl - Time to live in seconds
   * @returns {Promise<void>}
   */
  async set(key, value, ttl) {
    try {
      const serialized = JSON.stringify(value);
      if (ttl) {
        await redis.setex(key, ttl, serialized);
      } else {
        await redis.set(key, serialized);
      }
      logger.debug(`Cache set: ${key} with TTL ${ttl}s`);
    } catch (error) {
      logger.error(`Cache set error for key ${key}: ${error.message}`);
    }
  }

  /**
   * Delete specific cache key
   * @param {string} key - Cache key
   * @returns {Promise<void>}
   */
  async delete(key) {
    try {
      await redis.del(key);
      logger.debug(`Cache deleted: ${key}`);
    } catch (error) {
      logger.error(`Cache delete error for key ${key}: ${error.message}`);
    }
  }

  /**
   * Invalidate cache by pattern
   * @param {string} pattern - Key pattern (e.g., 'products:list:*')
   * @returns {Promise<number>} - Number of keys deleted
   */
  async invalidatePattern(pattern) {
    try {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
        logger.debug(`Cache invalidated pattern: ${pattern}, deleted ${keys.length} keys`);
      }
      return keys.length;
    } catch (error) {
      logger.error(`Cache invalidate pattern error for ${pattern}: ${error.message}`);
      return 0;
    }
  }

  /**
   * Clear all cache
   * @returns {Promise<void>}
   */
  async clear() {
    try {
      await redis.flushdb();
      logger.info('All cache cleared');
    } catch (error) {
      logger.error(`Cache clear error: ${error.message}`);
    }
  }

  /**
   * Check if key exists
   * @param {string} key - Cache key
   * @returns {Promise<boolean>}
   */
  async exists(key) {
    try {
      const result = await redis.exists(key);
      return result === 1;
    } catch (error) {
      logger.error(`Cache exists error for key ${key}: ${error.message}`);
      return false;
    }
  }
}

module.exports = new CacheManager();
