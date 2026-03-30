import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  TATUM_API_KEY: process.env.TATUM_API_KEY || '',
  PORT: parseInt(process.env.PORT || '3000', 10),
  WEBHOOK_BASE_URL: process.env.WEBHOOK_BASE_URL || 'http://localhost:3000/api/webhooks/tatum',
  WEBHOOK_HMAC_SECRET: process.env.WEBHOOK_HMAC_SECRET || 'demo-secret',
  DEMO_MODE: process.env.DEMO_MODE === 'true',
};
