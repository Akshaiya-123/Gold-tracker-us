// Root db.js proxying to config/db.js
const connectDB = require('./config/db');

module.exports = connectDB;
