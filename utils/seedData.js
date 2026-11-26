const mongoose = require('mongoose');
const config = require('../config/env');
const User = require('../models/User');
const Price = require('../models/Price');
const Alert = require('../models/Alert');
const Notification = require('../models/Notification');
const Watchlist = require('../models/Watchlist');
const { BENCHMARK_DEFAULTS } = require('./constants');

const seedDatabase = async (exitOnComplete = false) => {
  try {
    console.log('[Seeder] Starting database seeding for Gold & Silver Tracker India...');

    // 1. Seed Default User
    const existingUser = await User.findOne({ email: 'akshaiya.fintech@example.com' });
    let user = existingUser;

    if (!user) {
      user = await User.create({
        name: 'Akshaiya Sharma',
        email: 'akshaiya.fintech@example.com',
        phone: '9876543210',
        password: 'Password@123',
        isEmailVerified: true,
        isPhoneVerified: true,
        joinedDate: 'November 2026',
        preferences: {
          emailNotifications: true,
          smsNotifications: true,
          inAppNotifications: true,
          priceIncreaseAlerts: true,
          priceDecreaseAlerts: true,
          dailyMarketSummary: false,
          preferredCurrency: 'INR',
          preferredUnit: 'per_gram',
        },
      });
      console.log(`[Seeder] Seeded default user: ${user.email}`);
    }

    // 2. Seed Initial Benchmark Prices
    const priceCount = await Price.countDocuments();
    if (priceCount === 0) {
      const priceRecords = [];

      for (const purity of ['24K', '22K', '18K']) {
        const p = BENCHMARK_DEFAULTS.gold[purity];
        priceRecords.push({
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

      const s = BENCHMARK_DEFAULTS.silver.silver;
      priceRecords.push({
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

      await Price.insertMany(priceRecords);
      console.log(`[Seeder] Seeded ${priceRecords.length} initial benchmark prices`);
    }

    // 3. Seed Initial Alerts
    const alertCount = await Alert.countDocuments();
    if (alertCount === 0) {
      await Alert.insertMany([
        {
          metal: 'gold',
          purity: '22K',
          condition: 'below',
          targetPrice: 7300,
          unit: 'per_gram',
          channels: ['email', 'sms'],
          isActive: true,
          status: 'active',
          user: user._id,
          createdAt: new Date(Date.now() - 3 * 86400000),
        },
        {
          metal: 'gold',
          purity: '24K',
          condition: 'above',
          targetPrice: 8100,
          unit: 'per_gram',
          channels: ['email'],
          isActive: true,
          status: 'active',
          user: user._id,
          createdAt: new Date(Date.now() - 5 * 86400000),
        },
        {
          metal: 'silver',
          purity: 'silver',
          condition: 'below',
          targetPrice: 97.0,
          unit: 'per_gram',
          channels: ['email', 'sms'],
          isActive: false,
          status: 'triggered',
          lastTriggeredAt: new Date(Date.now() - 1 * 86400000),
          lastPriceSeen: 96.8,
          user: user._id,
          createdAt: new Date(Date.now() - 10 * 86400000),
        },
        {
          metal: 'gold',
          purity: '18K',
          condition: 'below',
          targetPrice: 5950,
          unit: 'per_gram',
          channels: ['sms'],
          isActive: false,
          status: 'disabled',
          user: user._id,
          createdAt: new Date(Date.now() - 14 * 86400000),
        },
      ]);
      console.log('[Seeder] Seeded initial demo alerts');
    }

    // 4. Seed Initial Notifications
    const notificationCount = await Notification.countDocuments();
    if (notificationCount === 0) {
      await Notification.insertMany([
        {
          title: 'Silver Price Alert Reached!',
          message: '999 Fine Silver price dropped to ₹96.80/g, reaching your target of ₹97.00/g.',
          metal: 'silver',
          purity: 'silver',
          condition: 'below',
          currentPrice: 96.8,
          targetPrice: 97.0,
          unit: 'per_gram',
          channels: ['email', 'sms'],
          deliveryStatus: { email: 'sent', sms: 'sent' },
          isRead: false,
          user: user._id,
          createdAt: new Date(Date.now() - 4 * 3600000),
        },
        {
          title: 'Gold 24K Milestone Alert',
          message: '24K Pure Gold surpassed ₹8,000/g benchmark. Current price is ₹8,050/g.',
          metal: 'gold',
          purity: '24K',
          condition: 'above',
          currentPrice: 8050,
          targetPrice: 8000,
          unit: 'per_gram',
          channels: ['email'],
          deliveryStatus: { email: 'sent', sms: 'skipped' },
          isRead: true,
          user: user._id,
          createdAt: new Date(Date.now() - 28 * 3600000),
        },
      ]);
      console.log('[Seeder] Seeded initial notifications');
    }

    // 5. Seed Watchlist
    const watchlistCount = await Watchlist.countDocuments();
    if (watchlistCount === 0) {
      await Watchlist.insertMany([
        {
          metal: 'gold',
          purity: '22K',
          note: 'Wedding Jewellery Purchase (Gold Chain 16g)',
          targetBuyPrice: 7200,
          user: user._id,
          addedAt: new Date(Date.now() - 7 * 86400000),
        },
        {
          metal: 'gold',
          purity: '24K',
          note: 'Sovereign Gold Coin Investment (10g)',
          targetBuyPrice: 7900,
          user: user._id,
          addedAt: new Date(Date.now() - 12 * 86400000),
        },
        {
          metal: 'silver',
          purity: 'silver',
          note: 'Silver Bar 1 Kg Accumulation',
          targetBuyPrice: 95000,
          user: user._id,
          addedAt: new Date(Date.now() - 4 * 86400000),
        },
      ]);
      console.log('[Seeder] Seeded initial bullion watchlist items');
    }

    console.log('[Seeder] All initial records seeded successfully!');
  } catch (err) {
    console.error('[Seeder] Seeding error:', err.message);
  } finally {
    if (exitOnComplete) {
      await mongoose.connection.close();
      process.exit(0);
    }
  }
};

// If run directly via "node utils/seedData.js"
if (require.main === module) {
  const connectDB = require('../config/db');
  (async () => {
    await connectDB();
    await seedDatabase(true);
  })();
}

module.exports = seedDatabase;
