module.exports = {
  // Cache key patterns
  CACHE_KEYS: {
    PRODUCTS_LIST: (page, limit) => `products:list:page:${page}:limit:${limit}`,
    PRODUCTS_LIST_PATTERN: 'products:list:*',
    PRODUCT_ITEM: (id) => `products:item:${id}`,
    PRODUCT_ITEM_PATTERN: 'products:item:*',
    RATE_LIMIT_KEYS: {
      IP: (ip) => `rate_limit:${ip}`,
      IP_PATTERN: 'rate_limit:*',
    },
  },

  // Validation error messages
  VALIDATION_MESSAGES: {
    NAME_REQUIRED: 'Product name is required',
    NAME_STRING: 'Product name must be a string',
    DESCRIPTION_STRING: 'Description must be a string',
    PRICE_REQUIRED: 'Product price is required',
    PRICE_NUMBER: 'Price must be a number',
    PRICE_MIN: 'Price must be greater than or equal to 0',
    CATEGORY_REQUIRED: 'Product category is required',
    CATEGORY_STRING: 'Category must be a string',
    SKU_REQUIRED: 'Product SKU is required',
    SKU_STRING: 'SKU must be a string',
    SKU_UNIQUE: 'SKU must be unique',
    STOCK_REQUIRED: 'Product stock is required',
    STOCK_NUMBER: 'Stock must be a number',
    STOCK_MIN: 'Stock must be greater than or equal to 0',
    ID_INVALID: 'Invalid product ID',
    ID_NOT_FOUND: 'Product not found',
  },

  // HTTP Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    NOT_FOUND: 404,
    CONFLICT: 409,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
  },

  // Pagination
  PAGINATION: {
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
    DEFAULT_PAGE: 1,
  },
};
