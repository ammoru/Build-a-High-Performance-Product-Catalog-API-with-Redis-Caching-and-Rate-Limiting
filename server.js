const app = require('./src/app');
const { connectDB } = require('./src/config/database');
const environment = require('./src/config/environment');
const logger = require('./src/utils/logger');
const productSeeder = require('./src/seeders/productSeeder');

let server;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Seed database if needed
    await productSeeder.seed();

    // Start Express server
    server = app.listen(environment.port, () => {
      logger.info(`Server running on http://localhost:${environment.port}`);
      logger.info(`Environment: ${environment.nodeEnv}`);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async () => {
  logger.info('Shutting down gracefully...');

  if (server) {
    server.close(async () => {
      try {
        const { disconnectDB } = require('./src/config/database');
        await disconnectDB();
        logger.info('Server closed');
        process.exit(0);
      } catch (error) {
        logger.error(`Error during shutdown: ${error.message}`);
        process.exit(1);
      }
    });
  } else {
    process.exit(0);
  }
};

// Handle termination signals
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.message}`);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
  process.exit(1);
});

// Start the server
startServer();
