const twilio = require('twilio');
const config = require('./env');

let twilioClient = null;

if (
  config.sms.twilio.accountSid &&
  config.sms.twilio.accountSid.startsWith('AC') &&
  config.sms.twilio.authToken &&
  !config.sms.twilio.authToken.includes('your_')
) {
  try {
    twilioClient = twilio(config.sms.twilio.accountSid, config.sms.twilio.authToken);
    console.log('[SMS Config] Twilio client initialized');
  } catch (err) {
    console.error('[SMS Config] Failed to initialize Twilio client:', err.message);
  }
} else {
  console.log('[SMS Config] Twilio credentials not configured; using simulated local SMS gateway.');
}

module.exports = {
  twilioClient,
  msg91Config: config.sms.msg91,
};
