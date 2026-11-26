const { PURITY_FACTORS } = require('./constants');

/**
 * Format currency in Indian Rupees format (e.g. ₹7,850 or ₹98,500)
 */
const formatINR = (amount, includeDecimal = false) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0';
  const num = Number(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: includeDecimal ? 2 : 0,
    minimumFractionDigits: includeDecimal ? 2 : 0,
  }).format(num);
};

/**
 * Format percentage difference
 */
const formatPercentage = (percent) => {
  if (percent === null || percent === undefined || isNaN(percent)) return '0.00%';
  const num = Number(percent);
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

/**
 * Calculate 22K and 18K derived prices based on 24K gold benchmark
 */
const deriveGoldPurities = (price24kPerGram, prevDay24k = null) => {
  const p22k = Math.round(price24kPerGram * PURITY_FACTORS['22K']);
  const p18k = Math.round(price24kPerGram * PURITY_FACTORS['18K']);

  const prev24k = prevDay24k || (price24kPerGram - 50);
  const prev22k = Math.round(prev24k * PURITY_FACTORS['22K']);
  const prev18k = Math.round(prev24k * PURITY_FACTORS['18K']);

  const getMetrics = (current, prev) => {
    const change = current - prev;
    const percentageChange = Number(((change / prev) * 100).toFixed(2));
    return {
      pricePerGram: current,
      price10Grams: current * 10,
      priceKg: current * 1000,
      previousDayPrice: prev,
      change,
      percentageChange,
      highToday: Math.round(current * 1.004),
      lowToday: Math.round(current * 0.993),
      openingPrice: prev,
      fiftyTwoWeekHigh: Math.round(current * 1.05),
      fiftyTwoWeekLow: Math.round(current * 0.78),
      lastUpdated: new Date().toISOString(),
    };
  };

  return {
    '24K': getMetrics(price24kPerGram, prev24k),
    '22K': getMetrics(p22k, prev22k),
    '18K': getMetrics(p18k, prev18k),
  };
};

/**
 * Calculate silver metrics
 */
const deriveSilverMetrics = (silverPerGram, prevDaySilver = null) => {
  const prev = prevDaySilver || (silverPerGram + 1.2);
  const change = Number((silverPerGram - prev).toFixed(2));
  const percentageChange = Number(((change / prev) * 100).toFixed(2));

  return {
    silver: {
      pricePerGram: silverPerGram,
      price10Grams: Number((silverPerGram * 10).toFixed(2)),
      priceKg: Math.round(silverPerGram * 1000),
      previousDayPrice: prev,
      change,
      percentageChange,
      highToday: Number((silverPerGram * 1.006).toFixed(2)),
      lowToday: Number((silverPerGram * 0.992).toFixed(2)),
      openingPrice: prev,
      fiftyTwoWeekHigh: Number((silverPerGram * 1.08).toFixed(2)),
      fiftyTwoWeekLow: Number((silverPerGram * 0.72).toFixed(2)),
      lastUpdated: new Date().toISOString(),
    },
  };
};

module.exports = {
  formatINR,
  formatPercentage,
  deriveGoldPurities,
  deriveSilverMetrics,
};
