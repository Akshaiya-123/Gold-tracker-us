const nodemailer = require('nodemailer');
const config = require('./env');

let transporter = null;

const isRealCredential = (str) => {
  return str && !str.includes('your_') && !str.includes('example.com') && str.length > 5;
};

const createTransporter = () => {
  if (isRealCredential(config.email.user) && isRealCredential(config.email.pass)) {
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
    console.log(`[Email Config] Nodemailer configured with host ${config.email.host}`);
  } else {
    // Development/Fallback mock transporter using Ethereal or console logger
    transporter = {
      sendMail: async (mailOptions) => {
        console.log(`[Email Mock Dispatch] Simulated email sent to ${mailOptions.to}`);
        console.log(`   Subject: ${mailOptions.subject}`);
        return {
          messageId: `mock-email-${Date.now()}`,
          response: 'Simulated 250 OK (Configure SMTP_USER/SMTP_PASS in .env for real email delivery)',
        };
      },
    };
    console.log('[Email Config] SMTP credentials not provided; using simulated delivery transporter.');
  }

  return transporter;
};

module.exports = {
  getTransporter: () => transporter || createTransporter(),
};
