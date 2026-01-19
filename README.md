# Product Catalog API

A high-performance, production-ready backend API for managing a product catalog with advanced caching and rate-limiting mechanisms. Built with Node.js, Express, MongoDB, and Redis.

## 🚀 Features

- ✅ **RESTful API** - 5 core endpoints for CRUD operations on products
- ✅ **Redis Caching** - Intelligent caching for product lists and individual items with 60+ second TTL
- ✅ **Rate Limiting** - IP-based rate limiting (100 requests/minute) with proper HTTP headers
- ✅ **Input Validation** - Comprehensive validation using express-validator
- ✅ **Error Handling** - Centralized error handling with appropriate HTTP status codes
- ✅ **Docker Containerization** - Complete Docker & Docker Compose setup for one-command deployment
- ✅ **Database Seeding** - Automatic seeding with 12 realistic products on startup
- ✅ **Comprehensive Testing** - Unit and integration tests with Jest
- ✅ **Structured Logging** - Request/response logging with Winston logger
- ✅ **Health Checks** - Built-in health check endpoint and Docker health monitors

## 📋 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- npm or yarn

### 1. Clone & Setup (Local Development)

```bash
# Clone the repository
git clone <repository-url>
cd product-catalog-api

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start MongoDB and Redis (required for local dev)
docker-compose up mongo redis -d
```

### 2. One-Command Docker Deployment

```bash
# Start all services (API, MongoDB, Redis)
docker-compose up

# In another terminal, run tests
docker-compose exec app npm test

# View logs
docker-compose logs -f app
```

The API will be available at `http://localhost:3000`

### 3. Local Development

```bash
# Install dependencies
npm install

# Start MongoDB and Redis
docker-compose up mongo redis -d

# Start the API in development mode (with auto-reload)
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage

# Seed database manually
npm run seed
```

## 📚 API Endpoints

### 1. Create Product
```http
POST /api/products
Content-Type: application/json

{
  "name": "Wireless Headphones Pro",
  "description": "High-quality wireless headphones with noise cancellation",
  "price": 199.99,
  "category": "Electronics",
  "sku": "WHP-001",
  "stock": 45
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Wireless Headphones Pro",
    "description": "High-quality wireless headphones with noise cancellation",
    "price": 199.99,
    "category": "Electronics",
    "sku": "WHP-001",
    "stock": 45,
    "available": true,
    "createdAt": "2024-01-19T10:00:00.000Z",
    "updatedAt": "2024-01-19T10:00:00.000Z"
  },
  "statusCode": 201
}
```

### 2. Get All Products (Paginated)
```http
GET /api/products?page=1&limit=10
```

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page (max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": {
    "items": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Wireless Headphones Pro",
        "price": 199.99,
        "category": "Electronics",
        "sku": "WHP-001",
        "stock": 45,
        "available": true,
        "createdAt": "2024-01-19T10:00:00.000Z",
        "updatedAt": "2024-01-19T10:00:00.000Z"
      }
      // ... more products
    ],
    "pagination": {
      "total": 12,
      "page": 1,
      "limit": 10,
      "pages": 2
    }
  },
  "statusCode": 200
}
```

### 3. Get Single Product
```http
GET /api/products/507f1f77bcf86cd799439011
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Product retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Wireless Headphones Pro",
    "description": "High-quality wireless headphones with noise cancellation",
    "price": 199.99,
    "category": "Electronics",
    "sku": "WHP-001",
    "stock": 45,
    "available": true,
    "createdAt": "2024-01-19T10:00:00.000Z",
    "updatedAt": "2024-01-19T10:00:00.000Z"
  },
  "statusCode": 200
}
```

**Response (404 Not Found):**
```json
{
  "success": false,
  "error": "not_found",
  "message": "Product not found",
  "statusCode": 404
}
```

### 4. Update Product
```http
PUT /api/products/507f1f77bcf86cd799439011
Content-Type: application/json

{
  "name": "Updated Product Name",
  "price": 149.99,
  "stock": 50
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Updated Product Name",
    "price": 149.99,
    "stock": 50,
    "available": true,
    "updatedAt": "2024-01-19T10:15:00.000Z"
  },
  "statusCode": 200
}
```

### 5. Delete Product
```http
DELETE /api/products/507f1f77bcf86cd799439011
```

**Response (204 No Content):**
```
(Empty body)
```

### 6. Health Check
```http
GET /health
```

**Response (200 OK):**
```json
{
  "status": "ok",
  "message": "Service is healthy"
}
```

## 🔍 Caching Strategy

### Cache Architecture

The API implements a two-level caching strategy using Redis:

#### **Product List Cache**
- **Cache Key:** `products:list:page:{page}:limit:{limit}`
- **TTL:** 5 minutes (300 seconds)
- **Invalidation:** When any product is created, updated, or deleted

#### **Individual Product Cache**
- **Cache Key:** `products:item:{id}`
- **TTL:** 15 minutes (900 seconds)
- **Invalidation:** When the specific product is updated or deleted

### Cache Behavior

1. **On GET /api/products:**
   - Check if list cache exists for (page, limit)
   - If cached: Return immediately from Redis (~10-20ms)
   - If miss: Fetch from MongoDB, cache result, return (~50-200ms)

2. **On GET /api/products/{id}:**
   - Check if product cache exists
   - If cached: Return immediately from Redis (~10-20ms)
   - If miss: Fetch from MongoDB, cache result, return (~50-200ms)

3. **On POST /api/products (Create):**
   - Create product in MongoDB
   - Invalidate all list caches (`products:list:*`)
   - Return created product

4. **On PUT /api/products/{id} (Update):**
   - Update product in MongoDB
   - Invalidate specific item cache (`products:item:{id}`)
   - Invalidate all list caches (`products:list:*`)
   - Return updated product

5. **On DELETE /api/products/{id}:**
   - Delete product from MongoDB
   - Invalidate specific item cache (`products:item:{id}`)
   - Invalidate all list caches (`products:list:*`)
   - Return 204 No Content

### Expected Performance

- **First request (cache miss):** 50-200ms
- **Cached request:** 10-50ms
- **Cache hit ratio:** 70-80% for typical workloads
- **Performance improvement:** 85-95% latency reduction on cache hits

## 🛡️ Rate Limiting

### Overview

The API implements IP-based rate limiting to prevent abuse and ensure fair usage across all endpoints.

### Configuration

```
Limit: 100 requests per 60 seconds per IP address
Algorithm: Sliding Window Counter
Storage: Redis (distributed)
```

### Rate Limit Headers

All API responses include rate limit information:

```
X-RateLimit-Limit: 100              // Maximum requests allowed
X-RateLimit-Remaining: 87           // Requests remaining in current window
X-RateLimit-Reset: 1642598400       // Unix timestamp when window resets
```

### Rate Limit Exceeded Response

```http
HTTP/1.1 429 Too Many Requests
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1642598400
Retry-After: 45
Content-Type: application/json

{
  "success": false,
  "error": "rate_limit_exceeded",
  "message": "Rate limit exceeded. Maximum 100 requests per 60 seconds allowed.",
  "statusCode": 429
}
```

## ✅ Input Validation

### Validation Rules

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `name` | String | ✓ | 1-255 characters, required |
| `description` | String | ✗ | Max 1000 characters |
| `price` | Number | ✓ | >= 0, required |
| `category` | String | ✓ | 1-100 characters, required |
| `sku` | String | ✓ | 1-50 characters, unique, required |
| `stock` | Integer | ✓ | >= 0, integer, required |

### Validation Error Response

```json
{
  "success": false,
  "error": "validation_error",
  "message": "Validation failed",
  "statusCode": 400,
  "details": {
    "name": "Product name is required",
    "price": "Price must be greater than or equal to 0"
  }
}
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run specific test file
npm test -- src/services/productService.test.js
```

### Test Coverage

The project includes comprehensive tests:

- **Unit Tests:** Validation logic, utility functions, service methods
- **Integration Tests:** API endpoints, caching behavior, rate limiting
- **Coverage Target:** 85%+ of business logic

### Test Files

```
src/
├── utils/
│   ├── responses.test.js       # Response formatter tests
│   ├── constants.test.js       # Constants validation
│   └── cacheManager.test.js    # Cache operations tests
├── services/
│   └── productService.test.js  # Service layer tests
├── controllers/
│   └── productController.test.js # Controller tests
└── middleware/
    └── validator.test.js       # Validation middleware tests
```

## 🐳 Docker Setup

### Using Docker Compose (Recommended)

```bash
# Start all services
docker-compose up

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Remove volumes (clear data)
docker-compose down -v
```

### Service Details

#### API Service
- **Image:** Built from local Dockerfile
- **Port:** 3000
- **Health Check:** Every 10 seconds
- **Depends On:** MongoDB, Redis

#### MongoDB
- **Image:** mongo:7
- **Port:** 27017
- **Volume:** `mongodb_data:/data/db`
- **Health Check:** Every 10 seconds

#### Redis
- **Image:** redis:7-alpine
- **Port:** 6379
- **Volume:** `redis_data:/data`
- **Health Check:** Every 10 seconds

### Environment Variables

See `.env.example` for all available options:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://mongo:27017/product_catalog
REDIS_HOST=redis
REDIS_PORT=6379
CACHE_TTL_LIST=300
CACHE_TTL_ITEM=900
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
LOG_LEVEL=info
```

## 📊 Project Structure

```
src/
├── config/
│   ├── database.js             # MongoDB connection
│   ├── redis.js                # Redis client
│   └── environment.js          # Environment validation
├── models/
│   └── Product.js              # Mongoose schema
├── services/
│   └── productService.js       # Business logic
├── controllers/
│   └── productController.js    # Route handlers
├── routes/
│   ├── index.js                # Route aggregator
│   └── products.js             # Product routes
├── middleware/
│   ├── validator.js            # Input validation
│   ├── rateLimiter.js          # Rate limiting
│   ├── cacheMiddleware.js      # Cache handling
│   ├── errorHandler.js         # Error handling
│   └── requestLogger.js        # Request logging
├── utils/
│   ├── logger.js               # Winston logger
│   ├── cacheManager.js         # Redis operations
│   ├── responses.js            # Response formatter
│   └── constants.js            # Constants
├── seeders/
│   └── productSeeder.js        # Database seeding
└── app.js                      # Express app
```

## 📝 Logging

The application uses Winston logger with the following levels:

- **INFO** - General information, API requests
- **WARN** - Warnings like product not found, rate limit exceeded
- **ERROR** - Errors, database failures, validation errors

### Log Output

```json
{
  "timestamp": "2024-01-19 10:00:00",
  "level": "info",
  "message": "retrieved 10 products (page 1, limit 10)",
  "service": "product-catalog-api"
}
```

## 🔒 Security Features

- ✅ **Helmet** - Security headers
- ✅ **CORS** - Cross-origin resource sharing
- ✅ **Input Validation** - Prevents injection attacks
- ✅ **Rate Limiting** - Prevents abuse
- ✅ **Error Handling** - No sensitive data exposure

## 🚀 Production Deployment

### Preparation

1. **Update `.env` for production:**
   ```env
   NODE_ENV=production
   MONGODB_URI=<production-mongodb-uri>
   REDIS_HOST=<production-redis-host>
   ```

2. **Build Docker image:**
   ```bash
   docker build -t product-api:latest .
   ```

3. **Push to registry:**
   ```bash
   docker tag product-api:latest <registry>/product-api:latest
   docker push <registry>/product-api:latest
   ```

4. **Deploy with orchestration:**
   - Kubernetes: Use provided Docker image
   - Docker Swarm: Update docker-compose.yml
   - Cloud platforms: AWS ECS, Google Cloud Run, Azure Container Instances

### Health Checks

The application provides health check endpoints:

```bash
# API health
curl http://localhost:3000/health

# Docker health
curl http://localhost:3000/health  # Used by Docker healthcheck
```

## 📖 API Documentation

For detailed API documentation with OpenAPI/Swagger specification, see `ARCHITECTURE.md` for implementation details.

## 🤝 Contributing

1. Follow the existing code structure
2. Write tests for new features
3. Ensure tests pass before submitting
4. Follow the existing code style

## 📄 License

MIT License

## 📞 Support

For issues or questions, please refer to the documentation or contact the maintainers.

---

**Last Updated:** January 19, 2026
**Version:** 1.0.0
