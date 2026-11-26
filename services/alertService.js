const Alert = require('../models/Alert');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendPriceAlertEmail } = require('./emailService');
const { sendPriceAlertSMS } = require('./smsService');
const { formatINR } = require('../utils/helpers');

/**
 * Check active alerts against latest bullion prices and dispatch alerts
 */
const checkAlertsAgainstPrices = async (latestPrices) => {
  try {
    const activeAlerts = await Alert.find({ isActive: true, status: 'active' });
    if (!activeAlerts || activeAlerts.length === 0) {
      return { checked: 0, triggered: 0 };
    }

    let triggeredCount = 0;

    for (const alert of activeAlerts) {
      let currentPrice = null;

      if (alert.metal === 'gold') {
        const goldEntry = latestPrices.gold[alert.purity] || latestPrices.gold['24K'];
        currentPrice = goldEntry?.pricePerGram;
      } else if (alert.metal === 'silver') {
        currentPrice = latestPrices.silver.silver?.pricePerGram;
      }

      if (currentPrice === null || currentPrice === undefined) {
        continue;
      }

      let isConditionMet = false;
      if (alert.condition === 'below' && currentPrice <= alert.targetPrice) {
        isConditionMet = true;
      } else if (alert.condition === 'above' && currentPrice >= alert.targetPrice) {
        isConditionMet = true;
      }

      if (isConditionMet) {
        triggeredCount++;

        // 1. Update Alert Status in Database
        alert.status = 'triggered';
        alert.isActive = false; // Set inactive once triggered so user can re-arm
        alert.lastTriggeredAt = new Date();
        alert.lastPriceSeen = currentPrice;
        await alert.save();

        // 2. Fetch User contact info (or fallback to default user)
        let user = null;
        if (alert.user) {
          user = await User.findById(alert.user);
        }
        if (!user) {
          user = await User.findOne({});
        }

        const recipientEmail = user?.email || 'akshaiya.fintech@example.com';
        const recipientPhone = user?.phone || '9876543210';
        const userName = user?.name || 'Investor';

        const deliveryStatus = {
          email: 'skipped',
          sms: 'skipped',
        };

        // 3. Dispatch Email if configured
        if (alert.channels.includes('email')) {
          const emailResult = await sendPriceAlertEmail({
            to: recipientEmail,
            alert,
            currentPrice,
            userName,
          });
          deliveryStatus.email = emailResult.success ? 'sent' : 'failed';
        }

        // 4. Dispatch SMS if configured
        if (alert.channels.includes('sms')) {
          const smsResult = await sendPriceAlertSMS({
            to: recipientPhone,
            alert,
            currentPrice,
          });
          deliveryStatus.sms = smsResult.success ? 'sent' : 'failed';
        }

        // 5. Create In-App Notification Log in MongoDB
        const metalLabel = alert.metal === 'gold' ? `${alert.purity} Gold` : '999 Fine Silver';
        const conditionText = alert.condition === 'below' ? 'dropped to' : 'reached';

        await Notification.create({
          alertId: alert._id.toString(),
          title: `${metalLabel} Price Alert Reached!`,
          message: `${metalLabel} price ${conditionText} ${formatINR(currentPrice)}/g, meeting your target of ${formatINR(alert.targetPrice)}/g.`,
          metal: alert.metal,
          purity: alert.purity,
          condition: alert.condition,
          currentPrice,
          targetPrice: alert.targetPrice,
          unit: alert.unit,
          channels: alert.channels,
          deliveryStatus,
          isRead: false,
          user: user?._id || null,
        });

        console.log(`[AlertService] Alert ${alert._id} TRIGGERED: ${metalLabel} at ${currentPrice} (Target: ${alert.targetPrice})`);
      }
    }

    return { checked: activeAlerts.length, triggered: triggeredCount };
  } catch (err) {
    console.error('[AlertService] Error during alert evaluation:', err.message);
    return { error: err.message };
  }
};

module.exports = {
  checkAlertsAgainstPrices,
};
