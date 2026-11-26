const express = require('express');
const router = express.Router();
const {
  getCurrentPrices,
  getHistoricalData,
  refreshPrices,
} = require('../controllers/priceController');

router.get('/current', getCurrentPrices);
router.get('/history', getHistoricalData);
router.post('/refresh', refreshPrices);

module.exports = router;
