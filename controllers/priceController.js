const priceService = require('../services/priceService');

/**
 * @desc    Get latest Indian bullion prices (Gold 24K, 22K, 18K & Silver)
 * @route   GET /api/prices/current
 * @access  Public
 */
exports.getCurrentPrices = async (req, res, next) => {
  try {
    const prices = await priceService.getCurrentPrices();
    res.status(200).json({
      success: true,
      data: prices,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get historical chart dataset (24h, 7d, 30d, 6m, 1y)
 * @route   GET /api/prices/history
 * @access  Public
 */
exports.getHistoricalData = async (req, res, next) => {
  try {
    const { metal = 'gold', purity = '24K', timeframe = '30d' } = req.query;
    const history = await priceService.getHistoricalData(metal, purity, timeframe);
    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Force a real-time price re-evaluation & market sync
 * @route   POST /api/prices/refresh
 * @access  Public
 */
exports.refreshPrices = async (req, res, next) => {
  try {
    const newPrices = priceService.calculateSimulatedPrices();
    await priceService.savePriceSnapshot(newPrices);
    res.status(200).json({
      success: true,
      message: 'Prices refreshed and persisted successfully',
      data: newPrices,
    });
  } catch (err) {
    next(err);
  }
};
