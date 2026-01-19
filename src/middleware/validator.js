const { body, param, query, validationResult } = require('express-validator');
const ResponseFormatter = require('../utils/responses');
const { VALIDATION_MESSAGES, HTTP_STATUS } = require('../utils/constants');
const logger = require('../utils/logger');

/**
 * Validation middleware that runs validators and checks for errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    logger.warn(`Validation error: ${JSON.stringify(errors.array())}`);
    const response = ResponseFormatter.validationError(
      errors.array(),
      HTTP_STATUS.BAD_REQUEST
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json(response);
  }

  next();
};

/**
 * Validators for product creation/update
 */
const validateProductBody = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage(VALIDATION_MESSAGES.NAME_REQUIRED)
    .isString()
    .withMessage(VALIDATION_MESSAGES.NAME_STRING)
    .isLength({ min: 1, max: 255 })
    .withMessage('Product name must be between 1 and 255 characters'),

  body('description')
    .optional()
    .trim()
    .isString()
    .withMessage(VALIDATION_MESSAGES.DESCRIPTION_STRING)
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),

  body('price')
    .notEmpty()
    .withMessage(VALIDATION_MESSAGES.PRICE_REQUIRED)
    .isFloat({ min: 0 })
    .withMessage(VALIDATION_MESSAGES.PRICE_MIN)
    .toFloat(),

  body('category')
    .trim()
    .notEmpty()
    .withMessage(VALIDATION_MESSAGES.CATEGORY_REQUIRED)
    .isString()
    .withMessage(VALIDATION_MESSAGES.CATEGORY_STRING)
    .isLength({ min: 1, max: 100 })
    .withMessage('Category must be between 1 and 100 characters'),

  body('sku')
    .trim()
    .notEmpty()
    .withMessage(VALIDATION_MESSAGES.SKU_REQUIRED)
    .isString()
    .withMessage(VALIDATION_MESSAGES.SKU_STRING)
    .isLength({ min: 1, max: 50 })
    .withMessage('SKU must be between 1 and 50 characters')
    .toUpperCase(),

  body('stock')
    .notEmpty()
    .withMessage(VALIDATION_MESSAGES.STOCK_REQUIRED)
    .isInt({ min: 0 })
    .withMessage(VALIDATION_MESSAGES.STOCK_MIN)
    .toInt(),
];

/**
 * Validators for product update (all fields optional)
 */
const validateProductUpdate = [
  body('name')
    .optional()
    .trim()
    .isString()
    .withMessage(VALIDATION_MESSAGES.NAME_STRING)
    .isLength({ min: 1, max: 255 })
    .withMessage('Product name must be between 1 and 255 characters'),

  body('description')
    .optional()
    .trim()
    .isString()
    .withMessage(VALIDATION_MESSAGES.DESCRIPTION_STRING)
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),

  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage(VALIDATION_MESSAGES.PRICE_MIN)
    .toFloat(),

  body('category')
    .optional()
    .trim()
    .isString()
    .withMessage(VALIDATION_MESSAGES.CATEGORY_STRING)
    .isLength({ min: 1, max: 100 })
    .withMessage('Category must be between 1 and 100 characters'),

  body('sku')
    .optional()
    .trim()
    .isString()
    .withMessage(VALIDATION_MESSAGES.SKU_STRING)
    .isLength({ min: 1, max: 50 })
    .withMessage('SKU must be between 1 and 50 characters')
    .toUpperCase(),

  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage(VALIDATION_MESSAGES.STOCK_MIN)
    .toInt(),
];

/**
 * Validator for product ID parameter
 */
const validateProductId = param('id')
  .matches(/^[0-9a-fA-F]{24}$/)
  .withMessage(VALIDATION_MESSAGES.ID_INVALID);

/**
 * Validators for pagination parameters
 */
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
];

module.exports = {
  validateProductBody,
  validateProductUpdate,
  validateProductId,
  validatePagination,
  handleValidationErrors,
};
