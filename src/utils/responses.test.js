const ResponseFormatter = require('../utils/responses');

describe('ResponseFormatter', () => {
  describe('success', () => {
    it('should return a success response with default values', () => {
      const data = { id: 1, name: 'Product' };
      const response = ResponseFormatter.success(data);

      expect(response.success).toBe(true);
      expect(response.data).toEqual(data);
      expect(response.message).toBe('Success');
      expect(response.statusCode).toBe(200);
    });

    it('should return a success response with custom message and status code', () => {
      const data = { id: 1 };
      const response = ResponseFormatter.success(data, 'Created', 201);

      expect(response.success).toBe(true);
      expect(response.message).toBe('Created');
      expect(response.statusCode).toBe(201);
    });
  });

  describe('error', () => {
    it('should return an error response', () => {
      const response = ResponseFormatter.error('test_error', 'Test error message', 400);

      expect(response.success).toBe(false);
      expect(response.error).toBe('test_error');
      expect(response.message).toBe('Test error message');
      expect(response.statusCode).toBe(400);
    });

    it('should include details if provided', () => {
      const details = { field: 'error' };
      const response = ResponseFormatter.error('test_error', 'Test', 400, details);

      expect(response.details).toEqual(details);
    });
  });

  describe('validationError', () => {
    it('should format validation errors', () => {
      const errors = [
        { param: 'name', msg: 'Name is required' },
        { param: 'price', msg: 'Price must be a number' },
      ];
      const response = ResponseFormatter.validationError(errors);

      expect(response.success).toBe(false);
      expect(response.error).toBe('validation_error');
      expect(response.details.name).toBe('Name is required');
      expect(response.details.price).toBe('Price must be a number');
      expect(response.statusCode).toBe(400);
    });

    it('should handle multiple errors for same field', () => {
      const errors = [
        { param: 'name', msg: 'Name is required' },
        { param: 'name', msg: 'Name must be a string' },
      ];
      const response = ResponseFormatter.validationError(errors);

      expect(Array.isArray(response.details.name)).toBe(true);
      expect(response.details.name.length).toBe(2);
    });
  });

  describe('paginated', () => {
    it('should return a paginated response', () => {
      const items = [{ id: 1 }, { id: 2 }];
      const response = ResponseFormatter.paginated(items, 10, 1, 10);

      expect(response.success).toBe(true);
      expect(response.data.items).toEqual(items);
      expect(response.data.pagination.total).toBe(10);
      expect(response.data.pagination.page).toBe(1);
      expect(response.data.pagination.limit).toBe(10);
      expect(response.data.pagination.pages).toBe(1);
    });

    it('should calculate pages correctly', () => {
      const response = ResponseFormatter.paginated([], 25, 1, 10);

      expect(response.data.pagination.pages).toBe(3);
    });
  });
});
