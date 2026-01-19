jest.mock('../services/productService');
jest.mock('../utils/cacheManager');
jest.mock('../utils/logger');

const productController = require('../controllers/productController');
const productService = require('../services/productService');
const cacheManager = require('../utils/cacheManager');

describe('ProductController', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      query: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('createProduct', () => {
    it('should create product and return 201 status', async () => {
      const productData = {
        name: 'Test Product',
        price: 99.99,
        category: 'Electronics',
        sku: 'TEST-001',
        stock: 10,
      };

      req.body = productData;
      const mockProduct = { _id: '507f1f77bcf86cd799439011', ...productData };
      productService.createProduct.mockResolvedValueOnce(mockProduct);

      await productController.createProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalled();
      const callArg = res.json.mock.calls[0][0];
      expect(callArg.success).toBe(true);
      expect(callArg.data).toEqual(mockProduct);
    });

    it('should call next with error on failure', async () => {
      const error = new Error('Create failed');
      productService.createProduct.mockRejectedValueOnce(error);

      await productController.createProduct(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('getProducts', () => {
    it('should return products from cache if available', async () => {
      req.query = { page: 1, limit: 10 };
      const cachedData = { products: [{ id: 1 }], total: 1 };
      cacheManager.get.mockResolvedValueOnce(cachedData);

      await productController.getProducts(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(cacheManager.get).toHaveBeenCalled();
    });

    it('should fetch from service if not cached', async () => {
      req.query = { page: 1, limit: 10 };
      cacheManager.get.mockResolvedValueOnce(null);
      const mockResult = { products: [{ id: 1 }], total: 1, page: 1, limit: 10 };
      productService.getProducts.mockResolvedValueOnce(mockResult);

      await productController.getProducts(req, res, next);

      expect(productService.getProducts).toHaveBeenCalledWith(1, 10);
      expect(cacheManager.set).toHaveBeenCalled();
    });

    it('should use default pagination values', async () => {
      req.query = {};
      cacheManager.get.mockResolvedValueOnce(null);
      const mockResult = { products: [], total: 0, page: 1, limit: 10 };
      productService.getProducts.mockResolvedValueOnce(mockResult);

      await productController.getProducts(req, res, next);

      expect(productService.getProducts).toHaveBeenCalledWith(1, 10);
    });
  });

  describe('getProductById', () => {
    it('should return product from cache if available', async () => {
      req.params = { id: '507f1f77bcf86cd799439011' };
      const cachedProduct = { _id: '507f1f77bcf86cd799439011', name: 'Product' };
      cacheManager.get.mockResolvedValueOnce(cachedProduct);

      await productController.getProductById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(cacheManager.get).toHaveBeenCalled();
    });

    it('should return 404 if product not found', async () => {
      req.params = { id: '507f1f77bcf86cd799439011' };
      cacheManager.get.mockResolvedValueOnce(null);
      productService.getProductById.mockResolvedValueOnce(null);

      await productController.getProductById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('updateProduct', () => {
    it('should update product and return 200 status', async () => {
      req.params = { id: '507f1f77bcf86cd799439011' };
      req.body = { name: 'Updated' };
      const mockProduct = { _id: '507f1f77bcf86cd799439011', name: 'Updated' };
      productService.updateProduct.mockResolvedValueOnce(mockProduct);

      await productController.updateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });

    it('should return 404 if product not found', async () => {
      req.params = { id: '507f1f77bcf86cd799439011' };
      productService.updateProduct.mockResolvedValueOnce(null);

      await productController.updateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('deleteProduct', () => {
    it('should delete product and return 204 status', async () => {
      req.params = { id: '507f1f77bcf86cd799439011' };
      productService.deleteProduct.mockResolvedValueOnce(true);

      await productController.deleteProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('should return 404 if product not found', async () => {
      req.params = { id: '507f1f77bcf86cd799439011' };
      productService.deleteProduct.mockResolvedValueOnce(false);

      await productController.deleteProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('health', () => {
    it('should return health status', async () => {
      await productController.health(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      const callArg = res.json.mock.calls[0][0];
      expect(callArg.success).toBe(true);
      expect(callArg.data.status).toBe('ok');
    });
  });
});
