const ResponseFormatter = require('../utils/responses');
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../utils/constants');

/**
 * Global error handling middleware
 * Must be defined after all other routes and middleware
 */
const errorHandler = (err, req, res, next) => {
  // Default error values
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let error = 'internal_server_error';
  let message = 'An unexpected error occurred';

  logger.error(`Error: ${err.message}`, { stack: err.stack });

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    error = 'validation_error';
    message = 'Validation failed';

    const details = {};
    Object.keys(err.errors).forEach((field) => {
      details[field] = err.errors[field].message;
    });

    const response = ResponseFormatter.error(
      error,
      message,
      statusCode,
      details
    );
    return res.status(statusCode).json(response);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = HTTP_STATUS.CONFLICT;
    error = 'duplicate_entry';
    message = 'A resource with this unique field already exists';

    const field = Object.keys(err.keyPattern)[0];
    const details = {};
    details[field] = `${field} must be unique`;

    const response = ResponseFormatter.error(
      error,
      message,
      statusCode,
      details
    );
    return res.status(statusCode).json(response);
  }

  // Mongoose cast error (invalid ID)
  if (err.name === 'CastError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    error = 'invalid_id';
    message = `Invalid ${err.kind} format for field "${err.path}"`;

    const response = ResponseFormatter.error(
      error,
      message,
      statusCode
    );
    return res.status(statusCode).json(response);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    error = 'invalid_token';
    message = 'Invalid or malformed token';

    const response = ResponseFormatter.error(
      error,
      message,
      statusCode
    );
    return res.status(statusCode).json(response);
  }

  // Custom API error
  if (err.statusCode) {
    statusCode = err.statusCode;
    error = err.error || error;
    message = err.message || message;
  }

  // MongoDB connection error
  if (err.name === 'MongoServerError' || err.name === 'MongoNetworkError') {
    statusCode = HTTP_STATUS.SERVICE_UNAVAILABLE;
    error = 'database_error';
    message = 'Database service is temporarily unavailable';
  }

  // Redis connection error
  if (err.name === 'RedisError' || err.message?.includes('Redis')) {
    statusCode = HTTP_STATUS.SERVICE_UNAVAILABLE;
    error = 'cache_service_error';
    message = 'Cache service is temporarily unavailable';
  }

  const response = ResponseFormatter.error(
    error,
    message,
    statusCode
  );

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
