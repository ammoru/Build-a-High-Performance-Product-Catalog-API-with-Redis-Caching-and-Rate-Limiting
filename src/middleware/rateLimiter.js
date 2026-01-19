const redis = require('../config/redis');
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../utils/constants');
const ResponseFormatter = require('../utils/responses');
const environment = require('../config/environment');

/**
 * Rate limiting middleware using sliding window counter with Redis
 * Limits requests per IP address within a time window
 */
const rateLimiter = async (req, res, next) => {
  try {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const rateKey = `rate_limit:${ip}`;
    const windowStartKey = `rate_limit_start:${ip}`;

    const currentTime = Date.now();
    const windowDuration = environment.rateLimit.windowMs;
    const maxRequests = environment.rateLimit.maxRequests;

    // Get window start time
    let windowStart = await redis.get(windowStartKey);

    if (!windowStart) {
      // New window - set window start time and counter
      await redis.setex(rateKey, Math.ceil(windowDuration / 1000), '1');
      await redis.setex(
        windowStartKey,
        Math.ceil(windowDuration / 1000),
        currentTime.toString()
      );

      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', maxRequests - 1);
      res.setHeader(
        'X-RateLimit-Reset',
        Math.floor((currentTime + windowDuration) / 1000)
      );

      return next();
    }

    windowStart = parseInt(windowStart, 10);
    const elapsedTime = currentTime - windowStart;

    // Check if window has expired
    if (elapsedTime > windowDuration) {
      // Reset counter and window
      await redis.setex(rateKey, Math.ceil(windowDuration / 1000), '1');
      await redis.setex(
        windowStartKey,
        Math.ceil(windowDuration / 1000),
        currentTime.toString()
      );

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', maxRequests - 1);
      res.setHeader(
        'X-RateLimit-Reset',
        Math.floor((currentTime + windowDuration) / 1000)
      );

      return next();
    }

    // Increment request counter
    const currentCount = await redis.incr(rateKey);
    const remaining = Math.max(0, maxRequests - currentCount);
    const resetTime = Math.floor((windowStart + windowDuration) / 1000);

    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', resetTime);

    if (currentCount > maxRequests) {
      const retryAfter = Math.ceil((windowStart + windowDuration - currentTime) / 1000);
      res.setHeader('Retry-After', retryAfter);

      logger.warn(
        `Rate limit exceeded for IP: ${ip}, requests: ${currentCount}/${maxRequests}`
      );

      const response = ResponseFormatter.error(
        'rate_limit_exceeded',
        `Rate limit exceeded. Maximum ${maxRequests} requests per ${windowDuration / 1000} seconds allowed.`,
        HTTP_STATUS.TOO_MANY_REQUESTS
      );

      return res
        .status(HTTP_STATUS.TOO_MANY_REQUESTS)
        .json(response);
    }

    next();
  } catch (error) {
    logger.error(`Rate limiter error: ${error.message}`);
    // Don't block requests if rate limiter fails
    next();
  }
};

module.exports = rateLimiter;
