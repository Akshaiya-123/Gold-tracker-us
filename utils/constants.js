// Indian Bullion Market Benchmarks, Purity Factors & Formatting Standards

const PURITY_FACTORS = {
  '24K': 1.0,         // 99.9% pure bullion standard
  '22K': 0.9167,      // 91.6% Hallmark jewellery standard
  '18K': 0.75,        // 75.0% Diamond jewellery standard
  'silver': 1.0,      // 99.9% Fine silver
};

const METALS = {
  GOLD: 'gold',
  SILVER: 'silver',
};

const PURITY_LABELS = {
  '24K': '24K Pure Gold (999)',
  '22K': '22K Standard Gold (916)',
  '18K': '18K Fine Gold (750)',
  'silver': '999 Fine Silver',
};

const UNITS = {
  PER_GRAM: 'per_gram',
  TEN_GRAMS: '10_grams',
  KILOGRAM: 'kilogram',
};

const BENCHMARK_DEFAULTS = {
  gold: {
    '24K': {
      pricePerGram: 8050,
      price10Grams: 80500,
      priceKg: 8050000,
      previousDayPrice: 7990,
      change: 60,
      percentageChange: 0.75,
      highToday: 8085,
      lowToday: 7980,
      openingPrice: 7995,
      fiftyTwoWeekHigh: 8250,
      fiftyTwoWeekLow: 6150,
    },
    '22K': {
      pricePerGram: 7380,
      price10Grams: 73800,
      priceKg: 7380000,
      previousDayPrice: 7325,
      change: 55,
      percentageChange: 0.75,
      highToday: 7410,
      lowToday: 7315,
      openingPrice: 7330,
      fiftyTwoWeekHigh: 7560,
      fiftyTwoWeekLow: 5640,
    },
    '18K': {
      pricePerGram: 6040,
      price10Grams: 60400,
      priceKg: 6040000,
      previousDayPrice: 5995,
      change: 45,
      percentageChange: 0.75,
      highToday: 6065,
      lowToday: 5985,
      openingPrice: 6000,
      fiftyTwoWeekHigh: 6190,
      fiftyTwoWeekLow: 4610,
    },
  },
  silver: {
    silver: {
      pricePerGram: 98.50,
      price10Grams: 985.00,
      priceKg: 98500,
      previousDayPrice: 99.80,
      change: -1.30,
      percentageChange: -1.30,
      highToday: 100.20,
      lowToday: 98.10,
      openingPrice: 99.70,
      fiftyTwoWeekHigh: 104.50,
      fiftyTwoWeekLow: 71.00,
    },
  },
};

module.exports = {
  PURITY_FACTORS,
  METALS,
  PURITY_LABELS,
  UNITS,
  BENCHMARK_DEFAULTS,
};
