const Redis = require('ioredis');
const environment = require('./environment');
const logger = require('../utils/logger');

const redis = new Redis({
  host: environment.redis.host,
  port: environment.redis.port,
  password: environment.redis.password,
  db: environment.redis.db,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

redis.on('connect', () => {
  logger.info('Redis connected successfully');
});

redis.on('error', (error) => {
  logger.error(`Redis connection error: ${error.message}`);
});

redis.on('reconnecting', () => {
  logger.warn('Redis reconnecting...');
});

module.exports = redis;
