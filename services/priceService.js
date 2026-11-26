const Price = require('../models/Price');
const { BENCHMARK_DEFAULTS, PURITY_FACTORS } = require('../utils/constants');
const { deriveGoldPurities, deriveSilverMetrics } = require('../utils/helpers');
const config = require('../config/env');

// In-memory runtime cache for high-throughput responses
let runtimePriceCache = {
  gold: { ...BENCHMARK_DEFAULTS.gold },
  silver: { ...BENCHMARK_DEFAULTS.silver },
  lastUpdated: new Date().toISOString(),
};

/**
 * Fluctuate price slightly to simulate realistic Indian intraday market movements
 */
const calculateSimulatedPrices = () => {
  const base24k = runtimePriceCache.gold['24K'].pricePerGram;
  const baseSilver = runtimePriceCache.silver.silver.pricePerGram;

  // Fluctuate Gold between -15 and +15 INR per gram
  const goldDelta = Math.floor(Math.random() * 31) - 15;
  const newGold24k = Math.max(7500, Math.min(8800, base24k + goldDelta));

  // Fluctuate Silver between -0.40 and +0.40 INR per gram
  const silverDelta = (Math.floor(Math.random() * 9) - 4) * 0.1;
  const newSilver = Number(Math.max(85.0, Math.min(115.0, baseSilver + silverDelta)).toFixed(2));

  const updatedGold = deriveGoldPurities(newGold24k, BENCHMARK_DEFAULTS.gold['24K'].previousDayPrice);
  const updatedSilver = deriveSilverMetrics(newSilver, BENCHMARK_DEFAULTS.silver.silver.previousDayPrice);

  runtimePriceCache = {
    gold: updatedGold,
    silver: updatedSilver,
    lastUpdated: new Date().toISOString(),
  };

  return runtimePriceCache;
};

/**
 * Get current prices: loads from MongoDB if available, otherwise generates/caches
 */
const getCurrentPrices = async () => {
  try {
    const currentPrices = await Price.find({ isCurrent: true });

    if (currentPrices && currentPrices.length >= 4) {
      const goldPrices = {};
      let silverPrices = {};

      for (const p of currentPrices) {
        if (p.metal === 'gold') {
          goldPrices[p.purity] = {
            pricePerGram: p.pricePerGram,
            price10Grams: p.price10Grams,
            priceKg: p.priceKg,
            previousDayPrice: p.previousDayPrice,
            change: p.change,
            percentageChange: p.percentageChange,
            highToday: p.highToday,
            lowToday: p.lowToday,
            openingPrice: p.openingPrice,
            fiftyTwoWeekHigh: p.fiftyTwoWeekHigh,
            fiftyTwoWeekLow: p.fiftyTwoWeekLow,
            lastUpdated: p.lastUpdated,
          };
        } else if (p.metal === 'silver') {
          silverPrices = {
            silver: {
              pricePerGram: p.pricePerGram,
              price10Grams: p.price10Grams,
              priceKg: p.priceKg,
              previousDayPrice: p.previousDayPrice,
              change: p.change,
              percentageChange: p.percentageChange,
              highToday: p.highToday,
              lowToday: p.lowToday,
              openingPrice: p.openingPrice,
              fiftyTwoWeekHigh: p.fiftyTwoWeekHigh,
              fiftyTwoWeekLow: p.fiftyTwoWeekLow,
              lastUpdated: p.lastUpdated,
            },
          };
        }
      }

      if (goldPrices['24K'] && goldPrices['22K'] && goldPrices['18K'] && silverPrices['silver']) {
        runtimePriceCache = {
          gold: goldPrices,
          silver: silverPrices,
          lastUpdated: new Date().toISOString(),
        };
        return runtimePriceCache;
      }
    }
  } catch (err) {
    console.warn('[PriceService] MongoDB fetch error, serving cache:', err.message);
  }

  return runtimePriceCache;
};

/**
 * Persist current prices into MongoDB
 */
const savePriceSnapshot = async (pricesToSave = null) => {
  const prices = pricesToSave || runtimePriceCache;

  try {
    // Unmark existing current flags
    await Price.updateMany({ isCurrent: true }, { isCurrent: false });

    const records = [];

    // Gold 24K, 22K, 18K
    for (const purity of ['24K', '22K', '18K']) {
      const p = prices.gold[purity];
      if (p) {
        records.push({
          metal: 'gold',
          purity,
          pricePerGram: p.pricePerGram,
          price10Grams: p.price10Grams,
          priceKg: p.priceKg,
          previousDayPrice: p.previousDayPrice,
          change: p.change,
          percentageChange: p.percentageChange,
          highToday: p.highToday,
          lowToday: p.lowToday,
          openingPrice: p.openingPrice,
          fiftyTwoWeekHigh: p.fiftyTwoWeekHigh,
          fiftyTwoWeekLow: p.fiftyTwoWeekLow,
          lastUpdated: new Date(),
          isCurrent: true,
        });
      }
    }

    // Silver
    const s = prices.silver.silver;
    if (s) {
      records.push({
        metal: 'silver',
        purity: 'silver',
        pricePerGram: s.pricePerGram,
        price10Grams: s.price10Grams,
        priceKg: s.priceKg,
        previousDayPrice: s.previousDayPrice,
        change: s.change,
        percentageChange: s.percentageChange,
        highToday: s.highToday,
        lowToday: s.lowToday,
        openingPrice: s.openingPrice,
        fiftyTwoWeekHigh: s.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: s.fiftyTwoWeekLow,
        lastUpdated: new Date(),
        isCurrent: true,
      });
    }

    if (records.length > 0) {
      await Price.insertMany(records);
      console.log(`[PriceService] Saved ${records.length} bullion price snapshots to MongoDB`);
    }

    return true;
  } catch (err) {
    console.error('[PriceService] Failed to persist price snapshot:', err.message);
    return false;
  }
};

/**
 * Generate historical chart points matching frontend format
 */
const getHistoricalData = async (metal = 'gold', purity = '24K', timeframe = '30d') => {
  const current = await getCurrentPrices();
  const basePrice =
    metal === 'gold'
      ? current.gold[purity]?.pricePerGram || 8050
      : current.silver.silver.pricePerGram || 98.50;

  const pointsCount = {
    '24h': 24,
    '7d': 7,
    '30d': 30,
    '6m': 26,
    '1y': 52,
  }[timeframe] || 30;

  const data = [];
  const now = new Date();
  const drift = metal === 'gold' ? 0.0008 : 0.0004;
  const volatility = metal === 'gold' ? 0.004 : 0.008;

  for (let i = pointsCount - 1; i >= 0; i--) {
    const date = new Date(now);
    let label = '';

    if (timeframe === '24h') {
      date.setHours(now.getHours() - i);
      label = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    } else if (timeframe === '7d' || timeframe === '30d') {
      date.setDate(now.getDate() - i);
      label = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    } else {
      date.setDate(now.getDate() - i * 7);
      label = date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    }

    const progress = (pointsCount - i) / pointsCount;
    const wave = Math.sin(progress * Math.PI * 4) * 0.015;
    const noise = (Math.sin(i * 1.7) * 0.5 + Math.cos(i * 2.3) * 0.5) * volatility;
    const discountFactor = 1 - (pointsCount - 1 - i) * drift;
    const calculatedPrice = basePrice * discountFactor * (1 + wave + noise);

    data.push({
      timestamp: date.toISOString(),
      label,
      dateFormatted: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      timeFormatted: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      price: Math.round(calculatedPrice * (metal === 'silver' ? 100 : 1)) / (metal === 'silver' ? 100 : 1),
    });
  }

  // Anchor the very last point to current live price
  if (data.length > 0) {
    data[data.length - 1].price = basePrice;
  }

  return data;
};

module.exports = {
  getCurrentPrices,
  calculateSimulatedPrices,
  savePriceSnapshot,
  getHistoricalData,
};
