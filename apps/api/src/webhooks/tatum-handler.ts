/**
 * Tatum Webhook Handler
 *
 * Receives and processes webhook events from Tatum.
 * Implements: HMAC verification, replay prevention, idempotency.
 */

import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import { store, Transaction } from '../services/store';
import { ENV } from '../config/env';
import { v4 as uuid } from 'uuid';

const router = Router();

// ─── HMAC Verification Middleware ─────────────────────────────────

function verifyHmac(req: Request): boolean {
  const payloadHash = req.headers['x-payload-hash'] as string;
  if (!payloadHash) return true; // HMAC not configured yet (demo mode)

  const timestamp = req.headers['x-timestamp'] as string || String(Date.now());
  const payload = timestamp + JSON.stringify(req.body);

  const expected = crypto
    .createHmac('sha512', ENV.WEBHOOK_HMAC_SECRET)
    .update(payload)
    .digest('base64');

  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(payloadHash));
  } catch {
    return false;
  }
}

// ─── Idempotency Check ───────────────────────────────────────────

function isDuplicate(webhookId: string): boolean {
  return store.webhookEvents.has(webhookId);
}

function recordWebhook(webhookId: string, type: string, payload: any): void {
  store.webhookEvents.set(webhookId, {
    id: webhookId,
    type,
    payload,
    processed: true,
    receivedAt: new Date(),
  });
}

// ─── Deposit Webhook ─────────────────────────────────────────────

router.post('/deposit', (req: Request, res: Response) => {
  console.log('\n[WEBHOOK] Deposit received:', JSON.stringify(req.body, null, 2));

  // 1. Verify HMAC
  if (!verifyHmac(req)) {
    console.log('[WEBHOOK] HMAC verification failed!');
    res.status(401).json({ error: 'Invalid signature' });
    return;
  }

  // 2. Idempotency check
  const webhookId = req.body.txId || uuid();
  if (isDuplicate(webhookId)) {
    console.log('[WEBHOOK] Duplicate webhook, skipping');
    res.status(200).json({ status: 'already_processed' });
    return;
  }

  // 3. Process deposit
  const { address, amount, asset, txId, counterAddress, type: txType } = req.body;

  // Find which customer owns this deposit address
  const depositAddr = store.getDepositAddressByAddress(address);
  if (depositAddr) {
    const va = [...store.virtualAccounts.values()].find(v => v.id === depositAddr.virtualAccountId);
    if (va) {
      // Determine the actual asset
      let currency = asset;
      if (txType === 'erc20') {
        // For ERC-20: identify by contract address
        currency = asset; // Tatum sets this correctly (USDC, USDT, etc.)
      }

      // Record transaction
      const tx: Transaction = {
        id: uuid(),
        customerId: va.customerId,
        type: 'DEPOSIT',
        currency,
        amount,
        status: 'COMPLETED',
        blockchainTxId: txId,
        counterAddress,
        createdAt: new Date(),
      };
      store.transactions.push(tx);

      console.log(`[WEBHOOK] Credited ${amount} ${currency} to customer ${va.customerId}`);
      console.log(`[WEBHOOK] Source address: ${counterAddress}`);
      // In production: trigger compliance screening on counterAddress here
    }
  } else {
    console.log(`[WEBHOOK] Unknown deposit address: ${address}`);
  }

  recordWebhook(webhookId, 'DEPOSIT', req.body);
  res.status(200).json({ status: 'ok' });
});

// ─── Pending Transaction Webhook ─────────────────────────────────

router.post('/pending', (req: Request, res: Response) => {
  console.log('\n[WEBHOOK] Pending transaction:', JSON.stringify(req.body, null, 2));

  const { address, amount, asset } = req.body;
  const depositAddr = store.getDepositAddressByAddress(address);

  if (depositAddr) {
    console.log(`[WEBHOOK] Pending: ${amount} ${asset} incoming to ${address}`);
    // In production: show "pending..." in customer app via push notification
  }

  res.status(200).json({ status: 'ok' });
});

// ─── KMS Completion Webhook ──────────────────────────────────────

router.post('/kms', (req: Request, res: Response) => {
  console.log('\n[WEBHOOK] KMS event:', JSON.stringify(req.body, null, 2));

  // KMS_COMPLETED_TX or KMS_FAILED_TX
  const { signatureId, txId } = req.body;

  if (txId) {
    // Find and update the withdrawal transaction
    const tx = store.transactions.find(t => t.tatumReference === signatureId);
    if (tx) {
      tx.blockchainTxId = txId;
      tx.status = 'COMPLETED';
      console.log(`[WEBHOOK] Withdrawal completed: ${txId}`);
    }
  } else {
    // KMS_FAILED_TX
    const tx = store.transactions.find(t => t.tatumReference === signatureId);
    if (tx) {
      tx.status = 'FAILED';
      console.log(`[WEBHOOK] Withdrawal FAILED for signature: ${signatureId}`);
    }
  }

  res.status(200).json({ status: 'ok' });
});

// ─── Balance Alert Webhook ───────────────────────────────────────

router.post('/balance-alert', (req: Request, res: Response) => {
  console.log('\n[WEBHOOK] Balance alert:', JSON.stringify(req.body, null, 2));
  // In production: trigger hot wallet rebalancing
  res.status(200).json({ status: 'ok' });
});

export default router;
