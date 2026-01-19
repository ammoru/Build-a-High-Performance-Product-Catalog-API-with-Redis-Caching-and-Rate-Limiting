jest.mock('../config/redis');
jest.mock('../utils/logger');

const CacheManager = require('../utils/cacheManager');
const redis = require('../config/redis');

describe('CacheManager', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('get', () => {
    it('should return parsed data when key exists', async () => {
      const mockData = { id: 1, name: 'Product' };
      redis.get.mockResolvedValueOnce(JSON.stringify(mockData));

      const result = await CacheManager.get('test-key');

      expect(result).toEqual(mockData);
      expect(redis.get).toHaveBeenCalledWith('test-key');
    });

    it('should return null when key does not exist', async () => {
      redis.get.mockResolvedValueOnce(null);

      const result = await CacheManager.get('test-key');

      expect(result).toBeNull();
    });

    it('should handle errors gracefully', async () => {
      const error = new Error('Redis error');
      redis.get.mockRejectedValueOnce(error);

      const result = await CacheManager.get('test-key');

      expect(result).toBeNull();
    });
  });

  describe('set', () => {
    it('should set value with TTL', async () => {
      const data = { id: 1 };
      redis.setex.mockResolvedValueOnce('OK');

      await CacheManager.set('test-key', data, 300);

      expect(redis.setex).toHaveBeenCalledWith(
        'test-key',
        300,
        JSON.stringify(data)
      );
    });

    it('should set value without TTL', async () => {
      const data = { id: 1 };
      redis.set.mockResolvedValueOnce('OK');

      await CacheManager.set('test-key', data);

      expect(redis.set).toHaveBeenCalledWith('test-key', JSON.stringify(data));
    });

    it('should handle errors gracefully', async () => {
      const error = new Error('Redis error');
      redis.setex.mockRejectedValueOnce(error);

      await expect(CacheManager.set('test-key', {}, 300)).resolves.toBeUndefined();
    });
  });

  describe('delete', () => {
    it('should delete key', async () => {
      redis.del.mockResolvedValueOnce(1);

      await CacheManager.delete('test-key');

      expect(redis.del).toHaveBeenCalledWith('test-key');
    });

    it('should handle errors gracefully', async () => {
      const error = new Error('Redis error');
      redis.del.mockRejectedValueOnce(error);

      await expect(CacheManager.delete('test-key')).resolves.toBeUndefined();
    });
  });

  describe('invalidatePattern', () => {
    it('should delete all keys matching pattern', async () => {
      const keys = ['products:list:page:1:limit:10', 'products:list:page:2:limit:10'];
      redis.keys.mockResolvedValueOnce(keys);
      redis.del.mockResolvedValueOnce(2);

      const count = await CacheManager.invalidatePattern('products:list:*');

      expect(count).toBe(2);
      expect(redis.keys).toHaveBeenCalledWith('products:list:*');
      expect(redis.del).toHaveBeenCalledWith(...keys);
    });

    it('should return 0 if no keys match', async () => {
      redis.keys.mockResolvedValueOnce([]);

      const count = await CacheManager.invalidatePattern('products:list:*');

      expect(count).toBe(0);
    });
  });

  describe('exists', () => {
    it('should return true if key exists', async () => {
      redis.exists.mockResolvedValueOnce(1);

      const result = await CacheManager.exists('test-key');

      expect(result).toBe(true);
    });

    it('should return false if key does not exist', async () => {
      redis.exists.mockResolvedValueOnce(0);

      const result = await CacheManager.exists('test-key');

      expect(result).toBe(false);
    });
  });
});
