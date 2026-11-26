const cron = require('node-cron');
const config = require('../config/env');
const priceService = require('../services/priceService');
const alertService = require('../services/alertService');

let cronTask = null;

/**
 * Executes a single price polling & alert evaluation tick
 */
const runPriceMonitoringTick = async () => {
  try {
    const timestamp = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' });

    // 1. Calculate live/simulated market price fluctuation
    const latestPrices = priceService.calculateSimulatedPrices();

    // 2. Persist price snapshot into MongoDB
    await priceService.savePriceSnapshot(latestPrices);

    // 3. Evaluate all active alerts against new bullion prices
    const result = await alertService.checkAlertsAgainstPrices(latestPrices);

    console.log(
      `[Cron Monitor ${timestamp} IST] Tick complete: Gold 24K: ₹${latestPrices.gold['24K'].pricePerGram}/g, Silver: ₹${latestPrices.silver.silver.pricePerGram}/g | Alerts: ${result.checked} checked, ${result.triggered} triggered.`
    );
  } catch (err) {
    console.error('[Cron Monitor Error] Tick failed:', err.message);
  }
};

/**
 * Start the background price monitoring cron
 */
const startPriceMonitoringCron = () => {
  if (cronTask) {
    console.log('[Cron Monitor] Already running.');
    return;
  }

  console.log(`[Cron Monitor] Scheduling price monitoring with pattern: "${config.cronSchedule}"`);

  cronTask = cron.schedule(config.cronSchedule, async () => {
    await runPriceMonitoringTick();
  });

  // Run an immediate initial tick on startup
  setTimeout(runPriceMonitoringTick, 3000);
};

/**
 * Stop background price monitoring cron
 */
const stopPriceMonitoringCron = () => {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
    console.log('[Cron Monitor] Price monitoring cron stopped.');
  }
};

module.exports = {
  startPriceMonitoringCron,
  stopPriceMonitoringCron,
  runPriceMonitoringTick,
};
