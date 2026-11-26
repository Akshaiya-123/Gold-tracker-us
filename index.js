const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const connectDB = require('./config/db');
const routes = require('./routes');
const logger = require('./middleware/logger');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { startPriceMonitoringCron } = require('./jobs/priceCron');
const seedDatabase = require('./utils/seedData');

const app = express();

// 1. CORS Configuration for Next.js frontend at http://localhost:3000
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  config.clientUrl,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Permissive in dev to avoid CORS blocking
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 2. Request Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 3. Request Logger
app.use(logger);

// 4. Root Welcome Route
app.get('/', (req, res) => {
  res.status(200).json({
    service: 'Gold & Silver Tracker India - Production Backend API',
    status: 'online',
    version: '1.0.0',
    documentation: {
      healthCheck: '/api/health',
      currentPrices: '/api/prices/current',
      priceHistory: '/api/prices/history?metal=gold&purity=24K&timeframe=30d',
      alerts: '/api/alerts',
      notifications: '/api/notifications',
      userProfile: '/api/user/profile',
      watchlist: '/api/watchlist',
    },
  });
});

// 5. Mount API Routes Aggregator at /api
app.use('/api', routes);

// 6. 404 & Centralized Error Handlers
app.use(notFound);
app.use(errorHandler);

// 7. Server Initialization
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Auto-seed initial data if DB is uninitialized
    await seedDatabase(false);

    // Start background price monitoring cron job
    startPriceMonitoringCron();

    // Start Express Listener
    const server = app.listen(config.port, () => {
      console.log(`=======================================================`);
      console.log(`🚀 Gold & Silver Tracker Backend API is RUNNING!`);
      console.log(`📡 Port:        ${config.port}`);
      console.log(`🌐 Base URL:    http://localhost:${config.port}`);
      console.log(`🏥 Health Check: http://localhost:${config.port}/api/health`);
      console.log(`🪙 Live Prices: http://localhost:${config.port}/api/prices/current`);
      console.log(`🖥️  Frontend:    ${config.clientUrl}`);
      console.log(`=======================================================`);
    });

    // Handle Unhandled Promise Rejections
    process.on('unhandledRejection', (err) => {
      console.error('[Unhandled Rejection]', err.message);
    });

    // Handle Uncaught Exceptions
    process.on('uncaughtException', (err) => {
      console.error('[Uncaught Exception]', err.message);
    });

    return server;
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
