const morgan = require('morgan');
const logger = require('../utils/logger');

/**
 * Request logging middleware
 * Uses morgan for HTTP request logging with custom format
 */
const requestLogger = morgan((tokens, req, res) => {
  const logObject = {
    timestamp: new Date().toISOString(),
    method: tokens.method(req, res),
    url: tokens.url(req, res),
    status: tokens.status(req, res),
    responseTime: `${tokens['response-time'](req, res)}ms`,
    ip: tokens['remote-addr'](req, res),
    userAgent: tokens['user-agent'](req, res),
  };

  const statusCode = parseInt(tokens.status(req, res), 10);

  // Log based on status code
  if (statusCode >= 400) {
    logger.warn(JSON.stringify(logObject));
  } else {
    logger.info(JSON.stringify(logObject));
  }

  return null; // Return null to prevent morgan's default output
});

module.exports = requestLogger;
