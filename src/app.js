const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const rateLimiter = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');
const logger = require('./utils/logger');

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors());
app.use(compression());

// Request Logging
app.use(requestLogger);

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Global Rate Limiter
app.use(rateLimiter);

// Routes
app.use('/api', routes);

// Health check route (redundant but can be helpful)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Service is healthy' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'not_found',
    message: `Route ${req.method} ${req.path} not found`,
    statusCode: 404,
  });
});

// Global Error Handler (must be last)
app.use(errorHandler);

module.exports = app;
