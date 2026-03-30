/**
 * Tatum Service - Core integration layer
 *
 * Wraps all Tatum REST API calls. In production, this would use
 * the SDK with HSM-backed signing. For the demo, we use direct
 * REST calls for clarity and use mnemonics directly (testnet only).
 */

import { ENV } from '../config/env';

const TATUM_BASE = 'https://api.tatum.io';

async function tatumRequest(method: string, path: string, body?: any): Promise<any> {
  const url = `${TATUM_BASE}${path}`;
  const headers: Record<string, string> = {
    'x-api-key': ENV.TATUM_API_KEY,
    'Content-Type': 'application/json',
  };

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(`Tatum API error [${res.status}] ${path}: ${JSON.stringify(data)}`);
  }

  return data;
}

// ─── Wallet Generation ──────────────────────────────────────────
// NOTE: In production, mnemonics MUST be generated locally in HSM.
// This uses Tatum's API for demo convenience on testnet only.

export async function generateWallet(chain: 'bitcoin' | 'ethereum') {
  return tatumRequest('GET', `/v3/${chain}/wallet`);
  // Returns: { mnemonic: "...", xpub: "..." }
}

// ─── Virtual Account Management ──────────────────────────────────

export async function createVirtualAccount(
  currency: string,
  xpub: string,
  customerExternalId: string
) {
  return tatumRequest('POST', '/v3/ledger/account', {
    currency,
    xpub,
    customer: {
      accountingCurrency: 'USD',
      externalId: customerExternalId,
    },
  });
}

export async function getVirtualAccount(accountId: string) {
  return tatumRequest('GET', `/v3/ledger/account/${accountId}`);
}

export async function freezeAccount(accountId: string) {
  return tatumRequest('PUT', `/v3/ledger/account/${accountId}/freeze`, {});
}

export async function unfreezeAccount(accountId: string) {
  return tatumRequest('PUT', `/v3/ledger/account/${accountId}/unfreeze`, {});
}

// ─── Deposit Addresses ───────────────────────────────────────────

export async function generateDepositAddress(accountId: string) {
  return tatumRequest('POST', `/v3/offchain/account/${accountId}/address`);
  // Returns: { address, derivationKey, xpub, currency }
}

export async function listDepositAddresses(accountId: string) {
  return tatumRequest('GET', `/v3/offchain/account/${accountId}/address`);
}

// ─── Off-Chain Transfers (Internal) ──────────────────────────────

export async function offchainTransfer(
  senderAccountId: string,
  recipientAccountId: string,
  amount: string,
  paymentId?: string
) {
  return tatumRequest('POST', '/v3/ledger/transaction', {
    senderAccountId,
    recipientAccountId,
    amount,
    anonymous: false,
    compliant: true,
    transactionType: 'PAYMENT',
    paymentId: paymentId || `PAY_${Date.now()}`,
    senderNote: 'Internal transfer',
    recipientNote: 'Internal transfer received',
  });
  // Returns: { reference: "uuid" }
}

// ─── Withdrawals ─────────────────────────────────────────────────

export async function withdrawBTC(
  senderAccountId: string,
  address: string,
  amount: string,
  mnemonic: string // In production: use signatureId with KMS
) {
  return tatumRequest('POST', '/v3/offchain/bitcoin/transfer', {
    senderAccountId,
    address,
    amount,
    mnemonic, // Production: replace with signatureId
  });
}

export async function withdrawETH(
  senderAccountId: string,
  address: string,
  amount: string,
  mnemonic: string
) {
  return tatumRequest('POST', '/v3/offchain/ethereum/transfer', {
    senderAccountId,
    address,
    amount,
    mnemonic,
  });
}

// Manual 3-step withdrawal (works for any chain)
export async function storeWithdrawal(
  senderAccountId: string,
  address: string,
  amount: string,
  currency: string,
  fee?: string
) {
  return tatumRequest('POST', '/v3/offchain/withdrawal', {
    senderAccountId,
    address,
    amount,
    attr: currency,
    fee: fee || '0',
  });
  // Returns: { id, reference, ... }
}

export async function completeWithdrawal(withdrawalId: string, txId: string) {
  return tatumRequest('PUT', `/v3/offchain/withdrawal/${withdrawalId}/${txId}`);
}

export async function cancelWithdrawal(withdrawalId: string) {
  return tatumRequest('DELETE', `/v3/offchain/withdrawal/${withdrawalId}`);
}

// ─── Transaction History ─────────────────────────────────────────

export async function getTransactionsByAccount(accountId: string, pageSize = 50, offset = 0) {
  return tatumRequest('POST', `/v3/ledger/transaction/account?pageSize=${pageSize}&offset=${offset}`, {
    id: accountId,
  });
}

export async function getTransactionsByCustomer(customerId: string, pageSize = 50, offset = 0) {
  return tatumRequest('POST', `/v3/ledger/transaction/customer?pageSize=${pageSize}&offset=${offset}`, {
    id: customerId,
  });
}

// ─── Notifications / Subscriptions ───────────────────────────────

export async function subscribeToDeposits(accountId: string, webhookUrl: string) {
  return tatumRequest('POST', '/v3/subscription', {
    type: 'ACCOUNT_INCOMING_BLOCKCHAIN_TRANSACTION',
    attr: { id: accountId, url: webhookUrl },
  });
}

export async function subscribeToPending(accountId: string, webhookUrl: string) {
  return tatumRequest('POST', '/v3/subscription', {
    type: 'ACCOUNT_PENDING_BLOCKCHAIN_TRANSACTION',
    attr: { id: accountId, url: webhookUrl },
  });
}

export async function listSubscriptions() {
  return tatumRequest('GET', '/v3/subscription');
}

export async function deleteSubscription(subscriptionId: string) {
  return tatumRequest('DELETE', `/v3/subscription/${subscriptionId}`);
}

// ─── Blockchain Data ─────────────────────────────────────────────

export async function getBlockchainBalance(chain: string, address: string) {
  return tatumRequest('GET', `/v4/data/balances?chain=${chain}&addresses=${address}`);
}
