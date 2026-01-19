const { CACHE_KEYS } = require('../utils/constants');

describe('Cache Keys Constants', () => {
  describe('PRODUCTS_LIST', () => {
    it('should generate correct cache key for product list', () => {
      const key = CACHE_KEYS.PRODUCTS_LIST(1, 10);
      expect(key).toBe('products:list:page:1:limit:10');
    });

    it('should generate different keys for different pages', () => {
      const key1 = CACHE_KEYS.PRODUCTS_LIST(1, 10);
      const key2 = CACHE_KEYS.PRODUCTS_LIST(2, 10);
      expect(key1).not.toBe(key2);
    });

    it('should generate different keys for different limits', () => {
      const key1 = CACHE_KEYS.PRODUCTS_LIST(1, 10);
      const key2 = CACHE_KEYS.PRODUCTS_LIST(1, 20);
      expect(key1).not.toBe(key2);
    });
  });

  describe('PRODUCT_ITEM', () => {
    it('should generate correct cache key for product item', () => {
      const id = '507f1f77bcf86cd799439011';
      const key = CACHE_KEYS.PRODUCT_ITEM(id);
      expect(key).toBe(`products:item:${id}`);
    });
  });

  describe('Cache Patterns', () => {
    it('should have correct list pattern', () => {
      expect(CACHE_KEYS.PRODUCTS_LIST_PATTERN).toBe('products:list:*');
    });

    it('should have correct item pattern', () => {
      expect(CACHE_KEYS.PRODUCT_ITEM_PATTERN).toBe('products:item:*');
    });
  });

  describe('Rate Limit Keys', () => {
    it('should generate correct rate limit key for IP', () => {
      const key = CACHE_KEYS.RATE_LIMIT_KEYS.IP('192.168.1.1');
      expect(key).toBe('rate_limit:192.168.1.1');
    });
  });

  describe('Validation Messages', () => {
    it('should have all required validation messages', () => {
      const messages = require('../utils/constants').VALIDATION_MESSAGES;
      
      expect(messages.NAME_REQUIRED).toBeDefined();
      expect(messages.PRICE_REQUIRED).toBeDefined();
      expect(messages.CATEGORY_REQUIRED).toBeDefined();
      expect(messages.SKU_REQUIRED).toBeDefined();
      expect(messages.STOCK_REQUIRED).toBeDefined();
    });
  });
});
