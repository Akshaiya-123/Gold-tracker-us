const axios = require('axios');
const app = require('../index');

const BASE_URL = 'http://localhost:5000/api';

const runTests = async () => {
  console.log('--- Starting Production Backend API Verification Suite ---');

  // Allow server to initialize
  await new Promise((resolve) => setTimeout(resolve, 2000));

  let passed = 0;
  let failed = 0;

  const test = async (name, fn) => {
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`❌ [FAIL] ${name}:`, err.response?.data || err.message);
      failed++;
    }
  };

  // 1. Health check
  await test('GET /health - System health and uptime', async () => {
    const res = await axios.get(`${BASE_URL}/health`);
    if (res.data.status !== 'ok' || !res.data.online) throw new Error('Health check invalid');
  });

  // 2. Current prices
  await test('GET /prices/current - 24K, 22K, 18K and Silver rates', async () => {
    const res = await axios.get(`${BASE_URL}/prices/current`);
    const { gold, silver } = res.data.data;
    if (!gold['24K'] || !gold['22K'] || !gold['18K'] || !silver['silver']) {
      throw new Error('Missing gold or silver benchmark rates');
    }
    console.log(`       Gold 24K: ₹${gold['24K'].pricePerGram}/g | Silver: ₹${silver.silver.pricePerGram}/g`);
  });

  // 3. Historical data
  await test('GET /prices/history - Historical chart series', async () => {
    const res = await axios.get(`${BASE_URL}/prices/history?metal=gold&purity=24K&timeframe=30d`);
    if (!Array.isArray(res.data.data) || res.data.data.length === 0) {
      throw new Error('Expected array of historical chart data points');
    }
    console.log(`       Generated ${res.data.data.length} chart points for 30d`);
  });

  // 4. Alerts API
  let createdAlertId = null;
  await test('POST /alerts - Create custom price alert', async () => {
    const res = await axios.post(`${BASE_URL}/alerts`, {
      metal: 'gold',
      purity: '22K',
      condition: 'below',
      targetPrice: 7250,
      unit: 'per_gram',
      channels: ['email', 'sms'],
    });
    if (!res.data.success || !res.data.data.id) throw new Error('Failed to create alert');
    createdAlertId = res.data.data.id;
  });

  await test('GET /alerts - Fetch active and triggered alerts', async () => {
    const res = await axios.get(`${BASE_URL}/alerts`);
    if (!Array.isArray(res.data.data) || res.data.data.length === 0) {
      throw new Error('Expected alerts list');
    }
  });

  await test(`PATCH /alerts/:id/toggle - Toggle alert active state`, async () => {
    const res = await axios.patch(`${BASE_URL}/alerts/${createdAlertId}/toggle`);
    if (res.data.data.isActive !== false) throw new Error('Alert should be toggled to false');
  });

  await test(`DELETE /alerts/:id - Delete test alert`, async () => {
    const res = await axios.delete(`${BASE_URL}/alerts/${createdAlertId}`);
    if (!res.data.success) throw new Error('Failed to delete alert');
  });

  // 5. Notifications API
  await test('GET /notifications - Retrieve notification history', async () => {
    const res = await axios.get(`${BASE_URL}/notifications`);
    if (!Array.isArray(res.data.data)) throw new Error('Expected notifications list');
  });

  await test('POST /notifications/test - Test notification dispatch simulator', async () => {
    const res = await axios.post(`${BASE_URL}/notifications/test`, { channel: 'both' });
    if (!res.data.success || !res.data.notification) throw new Error('Test dispatch failed');
  });

  // 6. User Profile & Preferences
  await test('GET /user/profile - Fetch user profile', async () => {
    const res = await axios.get(`${BASE_URL}/user/profile`);
    if (!res.data.success || !res.data.data.email) throw new Error('Failed to fetch user');
  });

  await test('PUT /user/preferences - Update user alert settings', async () => {
    const res = await axios.put(`${BASE_URL}/user/preferences`, {
      dailyMarketSummary: true,
      preferredCurrency: 'INR',
    });
    if (res.data.data.preferences.dailyMarketSummary !== true) {
      throw new Error('Preference update failed');
    }
  });

  // 7. Watchlist API
  let watchlistId = null;
  await test('POST /watchlist - Add purchase target goal', async () => {
    const res = await axios.post(`${BASE_URL}/watchlist`, {
      metal: 'gold',
      purity: '24K',
      note: 'Dhanteras 2026 Gold Coin (10g)',
      targetBuyPrice: 7950,
    });
    if (!res.data.success || !res.data.data.id) throw new Error('Watchlist creation failed');
    watchlistId = res.data.data.id;
  });

  await test('GET /watchlist - List purchase targets', async () => {
    const res = await axios.get(`${BASE_URL}/watchlist`);
    if (!Array.isArray(res.data.data) || res.data.data.length === 0) throw new Error('Watchlist empty');
  });

  await test('DELETE /watchlist/:id - Remove purchase target', async () => {
    const res = await axios.delete(`${BASE_URL}/watchlist/${watchlistId}`);
    if (!res.data.success) throw new Error('Watchlist deletion failed');
  });

  // 8. Authentication
  await test('POST /auth/login - User JWT login', async () => {
    const res = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'akshaiya.fintech@example.com',
      password: 'Password@123',
    });
    if (!res.data.token) throw new Error('Token missing in login response');
  });

  console.log(`\n=======================================================`);
  console.log(`Verification Complete: ${passed} passed, ${failed} failed.`);
  console.log(`=======================================================`);

  process.exit(failed > 0 ? 1 : 0);
};

runTests();
