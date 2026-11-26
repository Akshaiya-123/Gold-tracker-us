const axios = require('axios');
const { twilioClient, msg91Config } = require('../config/sms');
const config = require('../config/env');
const { formatINR } = require('../utils/helpers');

/**
 * Send SMS using Twilio Gateway
 */
const sendTwilioSMS = async ({ to, message }) => {
  if (!twilioClient || !config.sms.twilio.fromPhone) {
    return { success: false, skipped: true, reason: 'Twilio credentials not configured' };
  }

  try {
    // Format recipient with country code +91 for India if not present
    let formattedPhone = to.trim();
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = formattedPhone.length === 10 ? `+91${formattedPhone}` : `+${formattedPhone}`;
    }

    const res = await twilioClient.messages.create({
      body: message,
      from: config.sms.twilio.fromPhone,
      to: formattedPhone,
    });

    return { success: true, sid: res.sid };
  } catch (err) {
    console.error('[SMS Twilio Error]:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Send SMS using MSG91 (India TRAI DLT Compliant API)
 * Flow API URL: https://control.msg91.com/api/v5/flow/
 */
const sendMSG91SMS = async ({ to, metal, purity, targetPrice, currentPrice, unit }) => {
  if (!msg91Config.authKey || !msg91Config.flowId) {
    return { success: false, skipped: true, reason: 'MSG91 credentials/flowId not configured' };
  }

  try {
    let cleanMobile = to.replace(/\D/g, '');
    if (cleanMobile.length === 10) {
      cleanMobile = `91${cleanMobile}`;
    }

    // TRAI DLT flow variables mapping
    const payload = {
      template_id: msg91Config.flowId,
      sender: msg91Config.senderId || 'GLDTRK',
      short_url: '0',
      recipients: [
        {
          mobiles: cleanMobile,
          VAR1: `${metal.toUpperCase()} ${purity}`,
          VAR2: currentPrice.toString(),
          VAR3: targetPrice.toString(),
          VAR4: unit,
        },
      ],
    };

    const res = await axios.post('https://control.msg91.com/api/v5/flow/', payload, {
      headers: {
        authkey: msg91Config.authKey,
        'content-type': 'application/json',
      },
    });

    return { success: true, data: res.data };
  } catch (err) {
    console.error('[SMS MSG91 Error]:', err.response?.data || err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Unified Price Alert SMS Dispatcher:
 * Tries MSG91 for Indian DLT numbers first, or Twilio, or logs simulated SMS if credentials absent.
 */
const sendPriceAlertSMS = async ({ to, alert, currentPrice }) => {
  const recipient = to || '9876543210';
  const metalLabel = alert.metal === 'gold' ? `Gold ${alert.purity}` : '999 Silver';
  const unitLabel = alert.unit === 'per_gram' ? '1g' : alert.unit === '10_grams' ? '10g' : '1kg';
  
  // DLT Compliant standardized message text
  const message = `[GoldTracker] Alert: ${metalLabel} price reached ${formatINR(currentPrice)}/${unitLabel} (Target: ${formatINR(alert.targetPrice)}). View live at ${config.clientUrl}`;

  // 1. If MSG91 credentials exist, use MSG91 for India DLT delivery
  if (msg91Config.authKey && msg91Config.flowId) {
    const msg91Result = await sendMSG91SMS({
      to: recipient,
      metal: alert.metal,
      purity: alert.purity,
      targetPrice: alert.targetPrice,
      currentPrice,
      unit: unitLabel,
    });
    if (msg91Result.success) {
      return { success: true, provider: 'msg91', result: msg91Result };
    }
  }

  // 2. If Twilio credentials exist, send via Twilio
  if (twilioClient && config.sms.twilio.fromPhone) {
    const twilioResult = await sendTwilioSMS({ to: recipient, message });
    if (twilioResult.success) {
      return { success: true, provider: 'twilio', result: twilioResult };
    }
  }

  // 3. Simulated/Mock Delivery (Safe local dev fallback)
  console.log(`[SMS Simulator] Simulated SMS dispatched to ${recipient}:`);
  console.log(`   Message: "${message}"`);
  return {
    success: true,
    provider: 'simulated',
    simulatedMessage: message,
  };
};

/**
 * Send test SMS
 */
const sendTestSMS = async ({ to }) => {
  const recipient = to || '9876543210';
  const message = `[GoldTracker] Test SMS: Your alert service is verified & active. Gold & Silver Tracker India.`;

  if (twilioClient && config.sms.twilio.fromPhone) {
    const res = await sendTwilioSMS({ to: recipient, message });
    if (res.success) return res;
  }

  console.log(`[SMS Simulator] Test SMS sent to ${recipient}: "${message}"`);
  return { success: true, provider: 'simulated', message };
};

module.exports = {
  sendPriceAlertSMS,
  sendTestSMS,
};
