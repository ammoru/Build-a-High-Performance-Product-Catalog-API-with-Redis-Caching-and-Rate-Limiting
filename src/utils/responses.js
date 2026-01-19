/**
 * Standardized API response format
 */
class ResponseFormatter {
  /**
   * Success response
   * @param {any} data - Response data
   * @param {string} message - Optional message
   * @param {number} statusCode - HTTP status code
   * @returns {object}
   */
  static success(data, message = 'Success', statusCode = 200) {
    return {
      success: true,
      message,
      data,
      statusCode,
    };
  }

  /**
   * Error response
   * @param {string} error - Error type/code
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {any} details - Optional error details
   * @returns {object}
   */
  static error(error, message, statusCode = 500, details = null) {
    return {
      success: false,
      error,
      message,
      statusCode,
      ...(details && { details }),
    };
  }

  /**
   * Validation error response
   * @param {any} errors - Validation errors (usually from express-validator)
   * @param {number} statusCode - HTTP status code
   * @returns {object}
   */
  static validationError(errors, statusCode = 400) {
    const formattedErrors = {};

    if (Array.isArray(errors)) {
      errors.forEach((err) => {
        if (formattedErrors[err.param]) {
          if (Array.isArray(formattedErrors[err.param])) {
            formattedErrors[err.param].push(err.msg);
          } else {
            formattedErrors[err.param] = [formattedErrors[err.param], err.msg];
          }
        } else {
          formattedErrors[err.param] = err.msg;
        }
      });
    }

    return {
      success: false,
      error: 'validation_error',
      message: 'Validation failed',
      statusCode,
      details: formattedErrors,
    };
  }

  /**
   * Paginated response
   * @param {array} items - Array of items
   * @param {number} total - Total count
   * @param {number} page - Current page
   * @param {number} limit - Items per page
   * @param {string} message - Optional message
   * @returns {object}
   */
  static paginated(items, total, page, limit, message = 'Success') {
    return {
      success: true,
      message,
      data: {
        items,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      statusCode: 200,
    };
  }
}

module.exports = ResponseFormatter;
