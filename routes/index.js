const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const priceRoutes = require('./priceRoutes');
const alertRoutes = require('./alertRoutes');
const notificationRoutes = require('./notificationRoutes');
const userRoutes = require('./userRoutes');
const watchlistRoutes = require('./watchlistRoutes');

// API Health Check Endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    online: true,
    service: 'Gold & Silver Tracker India - Production API',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    version: '1.0.0',
    region: 'IN',
    currency: 'INR',
  });
});

// Mount modules
router.use('/auth', authRoutes);
router.use('/prices', priceRoutes);
router.use('/alerts', alertRoutes);
router.use('/notifications', notificationRoutes);
router.use('/user', userRoutes);
router.use('/watchlist', watchlistRoutes);

module.exports = router;
