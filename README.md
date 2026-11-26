# Gold & Silver Tracker (India) – Production Backend REST API 🥇🥈

A dedicated, production-grade Node.js & Express REST API service for the **Gold & Silver Tracker** application. It powers real-time bullion price tracking across India (Gold 24K, 22K, 18K & Silver), historical chart analytics, scheduled background price monitoring via **Node-Cron**, automated **Email alerts (Nodemailer)**, and **SMS notifications (Twilio & India TRAI DLT Compliant MSG91)**.

---

## 🏛️ Architecture & Folder Structure

```
gold-tracker-us/
├── config/
│   ├── db.js                 # MongoDB connection with retry logic & event listeners
│   ├── env.js                # Centralized environment variable validator & defaults
│   ├── email.js              # Nodemailer transport configuration & fallback simulator
│   └── sms.js                # Twilio client & MSG91 configurations
│
├── models/
│   ├── User.js               # User credentials, bcryptjs hashing, JWT token generation & preferences
│   ├── Price.js              # Snapshot of Indian bullion prices (24K, 22K, 18K & 999 Silver)
│   ├── Alert.js              # User threshold price alerts (Above / Below condition, Channels)
│   ├── Notification.js       # Notification logs & multi-channel delivery tracking
│   └── Watchlist.js          # Bullion purchase target accumulation goals
│
├── services/
│   ├── priceService.js       # Live MCX/IBJA market price engine & historical series generator
│   ├── alertService.js       # Background threshold evaluation & multi-channel dispatcher
│   ├── emailService.js       # Modern responsive HTML bullion alert email templates
│   └── smsService.js         # Twilio + MSG91 India TRAI DLT compliant SMS gateway
│
├── controllers/
│   ├── authController.js     # User registration, JWT login, and profile fetching
│   ├── priceController.js    # Live bullion prices, historical chart data, manual sync
│   ├── alertController.js    # Create, update, toggle, reactivate & delete price alerts
│   ├── notificationController.js # Dispatched notification logs & test simulator
│   ├── userController.js     # User contact info & alert channel preferences
│   └── watchlistController.js# Add, list & remove bullion target items
│
├── middleware/
│   ├── auth.js               # JWT verification & unauthenticated session fallback
│   ├── errorHandler.js       # Centralized error handler with standardized JSON output
│   └── logger.js             # HTTP request performance logger
│
├── routes/
│   ├── authRoutes.js         # /api/auth/*
│   ├── priceRoutes.js        # /api/prices/*
│   ├── alertRoutes.js        # /api/alerts/*
│   ├── notificationRoutes.js # /api/notifications/*
│   ├── userRoutes.js         # /api/user/*
│   ├── watchlistRoutes.js    # /api/watchlist/*
│   └── index.js              # Route aggregator & /api/health endpoint
│
├── jobs/
│   └── priceCron.js          # Node-Cron scheduled price monitor & alert checker
│
├── utils/
│   ├── constants.js          # Indian bullion standards (IBJA, purities, units)
│   ├── helpers.js            # Currency & percentage formatting, derived metrics
│   └── seedData.js           # Database seeder for demo user, benchmark rates & alerts
│
├── test/
│   └── apiTest.js            # Automated verification test suite
│
├── .env.example              # Environment variables template
├── .env                      # Local environment configuration
├── db.js                     # Root db connector
├── index.js                  # Main server entrypoint (Express 5, CORS, cron startup)
└── package.json              # Dependencies and npm run scripts
```

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Runtime** | Node.js (v18+) |
| **Framework** | Express.js (v5) |
| **Database** | MongoDB with Mongoose ODM (v9) |
| **Authentication** | JWT (JSON Web Tokens) with `bcryptjs` |
| **Scheduler** | `node-cron` (Runs periodic bullion price checks) |
| **Email Service** | `nodemailer` (Responsive HTML templates with SMTP / Gmail / Resend) |
| **SMS Service** | `twilio` & `MSG91` (India TRAI DLT Compliant Flow API) |
| **CORS** | Configured for Next.js frontend (`http://localhost:3000`) |

---

## ⚙️ Environment Variables (.env)

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/gold_tracker_india` |
| `JWT_SECRET` | Secret key for JWT signing | `your_secret_key` |
| `PRICE_CRON_SCHEDULE` | Cron pattern for price checks | `* * * * *` (Every minute) |
| `SMTP_HOST` | Nodemailer SMTP server | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port | `587` |
| `SMTP_USER` | Email username | `alerts@goldtracker.in` |
| `SMTP_PASS` | App password | `your_gmail_app_password` |
| `TWILIO_ACCOUNT_SID`| Twilio Account SID | `ACxxxxxxxxxxxxxxxx` |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token | `your_auth_token` |
| `TWILIO_FROM_PHONE` | Twilio Sender Phone | `+1xxxxxxxxxx` |
| `MSG91_AUTH_KEY` | MSG91 API Key | `your_msg91_auth_key` |
| `MSG91_SENDER_ID` | TRAI DLT Sender ID | `GLDTRK` |
| `MSG91_FLOW_ID` | TRAI DLT Template ID | `your_dlt_template_id` |

> **Graceful Sandbox Simulation**: If SMTP or SMS credentials are not configured, the service automatically routes messages through an in-memory development simulator. This ensures seamless local testing without crashes.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed Initial Database
Seed benchmark prices, demo alerts, and default user account:
```bash
npm run seed
```

### 3. Start Development Server
```bash
npm run dev
# or for standard production start:
npm start
```
The server will boot up at `http://localhost:5000`.

### 4. Run Automated Test Suite
```bash
node test/apiTest.js
```

---

## 📡 API Reference Documentation

### 🏥 Health & System Status
- **`GET /api/health`**
  - Returns backend uptime, timestamp, region (`IN`), and service status.

### 🪙 Bullion Prices
- **`GET /api/prices/current`**
  - Returns real-time prices for **Gold 24K, 22K, 18K** and **999 Fine Silver** with per-gram, 10g (Tola), and 1kg metrics, intraday change, and highs/lows.
- **`GET /api/prices/history?metal=gold&purity=24K&timeframe=30d`**
  - Generates SVG chart data points for `24h`, `7d`, `30d`, `6m`, and `1y` intervals.
- **`POST /api/prices/refresh`**
  - Manually forces an instant market fluctuation tick and MongoDB snapshot.

### 🚨 Smart Price Alerts
- **`GET /api/alerts`** — List all user alerts (sorted by creation date).
- **`POST /api/alerts`** — Create a new alert.
  ```json
  {
    "metal": "gold",
    "purity": "22K",
    "condition": "below",
    "targetPrice": 7300,
    "unit": "per_gram",
    "channels": ["email", "sms"]
  }
  ```
- **`PUT /api/alerts/:id`** — Update an existing alert.
- **`PATCH /api/alerts/:id/toggle`** — Toggle active/disabled status.
- **`PATCH /api/alerts/:id/reactivate`** — Re-arm a triggered alert.
- **`DELETE /api/alerts/:id`** — Remove alert.

### 🔔 Notifications Center
- **`GET /api/notifications`** — Retrieve dispatched notification history.
- **`PATCH /api/notifications/:id/read`** — Mark single notification as read.
- **`PATCH /api/notifications/read-all`** — Mark all notifications as read.
- **`POST /api/notifications/test`** — Dispatches a test alert via Email or SMS.
  ```json
  { "channel": "both" }
  ```

### 🎯 Bullion Watchlist
- **`GET /api/watchlist`** — List purchase goals (coins, jewellery, bars).
- **`POST /api/watchlist`** — Add new target goal with note and target buy price.
- **`DELETE /api/watchlist/:id`** — Remove item.

### 👤 User & Auth
- **`POST /api/auth/register`** — Register user with bcrypt password encryption.
- **`POST /api/auth/login`** — Login and receive signed JWT token.
- **`GET /api/user/profile`** — Fetch profile details.
- **`PUT /api/user/profile`** — Update name, phone, or email.
- **`PUT /api/user/preferences`** — Update alert sensitivity and notification channel settings.

---

## 🇮🇳 India TRAI DLT Compliance (MSG91)

For SMS delivery across Indian telecom operators (Jio, Airtel, Vi, BSNL), all SMS content must adhere to **Telecom Regulatory Authority of India (TRAI)** DLT standards:
1. **Entity Registration**: Register on a DLT portal (e.g. Jio DLT / Vilpower / Airtel DLT).
2. **Sender ID (Header)**: 6-character registered alphabetic header (e.g. `GLDTRK`).
3. **Template Format**: Registered transactional flow template with variables:
   `Alert: {#var#} price has reached Rs.{#var#}/{#var#}. Check details at Gold Tracker.`
4. Configured in `.env` via `MSG91_FLOW_ID` and `MSG91_SENDER_ID`.
