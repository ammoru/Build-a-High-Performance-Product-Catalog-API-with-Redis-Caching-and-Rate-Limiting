jest.mock('../models/Product');
jest.mock('../utils/cacheManager');
jest.mock('../utils/logger');

const productService = require('../services/productService');
const Product = require('../models/Product');
const cacheManager = require('../utils/cacheManager');

describe('ProductService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createProduct', () => {
    it('should create a product and invalidate list cache', async () => {
      const productData = {
        name: 'Test Product',
        price: 99.99,
        category: 'Electronics',
        sku: 'TEST-001',
        stock: 10,
      };

      const mockProduct = {
        _id: '507f1f77bcf86cd799439011',
        ...productData,
        toObject: jest.fn().mockReturnValue({
          _id: '507f1f77bcf86cd799439011',
          ...productData,
        }),
        save: jest.fn().mockResolvedValue({
          _id: '507f1f77bcf86cd799439011',
          ...productData,
          toObject: jest.fn().mockReturnValue({
            _id: '507f1f77bcf86cd799439011',
            ...productData,
          }),
        }),
      };

      Product.mockImplementation(() => mockProduct);

      const result = await productService.createProduct(productData);

      expect(result).toEqual({
        _id: '507f1f77bcf86cd799439011',
        ...productData,
      });
      expect(cacheManager.invalidatePattern).toHaveBeenCalledWith('products:list:*');
    });

    it('should throw error on save failure', async () => {
      const error = new Error('Save failed');
      
      const mockProduct = {
        save: jest.fn().mockRejectedValue(error),
      };
      
      Product.mockImplementation(() => mockProduct);

      await expect(
        productService.createProduct({})
      ).rejects.toThrow('Save failed');
    });
  });

  describe('getProducts', () => {
    it('should return paginated products', async () => {
      const mockProducts = [
        { _id: 1, name: 'Product 1' },
        { _id: 2, name: 'Product 2' },
      ];

      Product.find = jest.fn().mockReturnValue({
        skip: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            sort: jest.fn().mockReturnValue({
              lean: jest.fn().mockResolvedValueOnce(mockProducts),
            }),
          }),
        }),
      });

      Product.countDocuments = jest.fn().mockResolvedValueOnce(10);

      const result = await productService.getProducts(1, 10);

      expect(result.products).toEqual(mockProducts);
      expect(result.total).toBe(10);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe('getProductById', () => {
    it('should return product if found', async () => {
      const mockProduct = { _id: '507f1f77bcf86cd799439011', name: 'Product' };

      Product.findById = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValueOnce(mockProduct),
      });

      const result = await productService.getProductById('507f1f77bcf86cd799439011');

      expect(result).toEqual(mockProduct);
    });

    it('should return null if product not found', async () => {
      Product.findById = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValueOnce(null),
      });

      const result = await productService.getProductById('invalid-id');

      expect(result).toBeNull();
    });
  });

  describe('updateProduct', () => {
    it('should update product and invalidate caches', async () => {
      const updateData = { name: 'Updated Product' };
      const mockProduct = {
        _id: '507f1f77bcf86cd799439011',
        name: 'Updated Product',
      };

      Product.skuExists = jest.fn().mockResolvedValueOnce(false);
      Product.findByIdAndUpdate = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValueOnce(mockProduct),
      });

      const result = await productService.updateProduct('507f1f77bcf86cd799439011', updateData);

      expect(result).toEqual(mockProduct);
      expect(cacheManager.delete).toHaveBeenCalled();
      expect(cacheManager.invalidatePattern).toHaveBeenCalled();
    });

    it('should return null if product not found', async () => {
      Product.findByIdAndUpdate = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValueOnce(null),
      });

      const result = await productService.updateProduct('invalid-id', {});

      expect(result).toBeNull();
    });
  });

  describe('deleteProduct', () => {
    it('should delete product and invalidate caches', async () => {
      const mockProduct = { _id: '507f1f77bcf86cd799439011' };

      Product.findByIdAndDelete = jest.fn().mockResolvedValueOnce(mockProduct);

      const result = await productService.deleteProduct('507f1f77bcf86cd799439011');

      expect(result).toBe(true);
      expect(cacheManager.delete).toHaveBeenCalled();
      expect(cacheManager.invalidatePattern).toHaveBeenCalled();
    });

    it('should return false if product not found', async () => {
      Product.findByIdAndDelete = jest.fn().mockResolvedValueOnce(null);

      const result = await productService.deleteProduct('invalid-id');

      expect(result).toBe(false);
    });
  });
});
