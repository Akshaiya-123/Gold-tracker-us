const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gold_tracker_india',
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_gold_silver_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cronSchedule: process.env.PRICE_CRON_SCHEDULE || '* * * * *',
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || '"Gold & Silver Tracker" <alerts@goldtracker.in>',
  },
  sms: {
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID || '',
      authToken: process.env.TWILIO_AUTH_TOKEN || '',
      fromPhone: process.env.TWILIO_FROM_PHONE || '',
    },
    msg91: {
      authKey: process.env.MSG91_AUTH_KEY || '',
      senderId: process.env.MSG91_SENDER_ID || 'GLDTRK',
      flowId: process.env.MSG91_FLOW_ID || '',
      dltTeId: process.env.MSG91_DLT_TE_ID || '',
    },
  },
  simulation: {
    enabled: process.env.ENABLE_PRICE_SIMULATION !== 'false',
    baseGold24k: parseFloat(process.env.BASE_GOLD_24K_PRICE || '8050'),
    baseSilver: parseFloat(process.env.BASE_SILVER_PRICE || '98.50'),
  },
};

module.exports = config;
