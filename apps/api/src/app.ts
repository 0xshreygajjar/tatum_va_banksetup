/**
 * Bank Crypto Services - Demo App
 *
 * Express server exposing REST API for:
 * - Customer onboarding (multi-asset wallet creation)
 * - Portfolio view (balances across BTC, ETH, USDC, USDT)
 * - Internal transfers (off-chain, instant, free)
 * - Withdrawals (on-chain with approval tiers)
 * - Webhook ingestion (deposits, pending, KMS events)
 */

import express from 'express';
import cors from 'cors';
import { ENV } from './config/env';
import { initMasterWallets } from './services/wallet.service';
import apiRoutes from './routes/api.routes';
import webhookRoutes from './webhooks/tatum-handler';

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:3001', credentials: true }));
app.use(express.json());

// Routes
app.use('/api', apiRoutes);
app.use('/api/webhooks/tatum', webhookRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
async function start() {
  console.log('================================================');
  console.log('  Bank Crypto Services - Tatum Demo');
  console.log('================================================\n');

  if (!ENV.TATUM_API_KEY) {
    console.log('WARNING: No TATUM_API_KEY set. Copy .env.example to .env and add your key.');
    console.log('Get a free testnet key at: https://dashboard.tatum.io\n');
  }

  // Initialize master wallets (one-time)
  if (ENV.TATUM_API_KEY) {
    console.log('Initializing master wallets...');
    try {
      await initMasterWallets();
      console.log('Master wallets ready.\n');
    } catch (err) {
      console.log(`Master wallet init failed: ${(err as Error).message}`);
      console.log('The server will start, but some operations may fail.\n');
    }
  }

  app.listen(ENV.PORT, () => {
    console.log(`Server running on http://localhost:${ENV.PORT}`);
    console.log(`\nAPI Endpoints:`);
    console.log(`  POST /api/customers/onboard          - Onboard a customer`);
    console.log(`  GET  /api/customers/:id/portfolio     - View portfolio`);
    console.log(`  GET  /api/customers/:id/transactions  - Transaction history`);
    console.log(`  GET  /api/customers/:id/deposit-address/:currency - Get deposit address`);
    console.log(`  POST /api/transfers                   - Internal transfer`);
    console.log(`  POST /api/withdrawals                 - Withdraw to external`);
    console.log(`  GET  /api/admin/state                 - Debug: view all state`);
    console.log(`\nWebhook endpoints:`);
    console.log(`  POST /api/webhooks/tatum/deposit      - Deposit notifications`);
    console.log(`  POST /api/webhooks/tatum/pending      - Pending tx notifications`);
    console.log(`  POST /api/webhooks/tatum/kms          - KMS completion events`);
    console.log(`\nRun the demo: npm run demo`);
  });
}

start();
