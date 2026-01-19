const cacheManager = require('../utils/cacheManager');
const logger = require('../utils/logger');

/**
 * Cache middleware for GET requests
 * Checks cache before passing to controller, caches response after DB fetch
 */
const cacheMiddleware = (cacheKeyGenerator, ttl) => {
  return async (req, res, next) => {
    try {
      // Only cache GET requests
      if (req.method !== 'GET') {
        return next();
      }

      const cacheKey = cacheKeyGenerator(req);

      // Try to get from cache
      const cachedData = await cacheManager.get(cacheKey);
      if (cachedData) {
        logger.debug(`Cache hit for key: ${cacheKey}`);
        req.cachedData = cachedData;
        return next();
      }

      logger.debug(`Cache miss for key: ${cacheKey}`);

      // Intercept res.json to cache the response
      const originalJson = res.json.bind(res);

      res.json = function (data) {
        // Only cache successful responses
        if (res.statusCode === 200 && data.success !== false) {
          cacheManager.set(cacheKey, data.data, ttl);
        }
        return originalJson(data);
      };

      next();
    } catch (error) {
      logger.error(`Cache middleware error: ${error.message}`);
      next();
    }
  };
};

module.exports = cacheMiddleware;
