/**
 * Customer Service
 *
 * Handles customer onboarding: KYC verification, crypto account creation,
 * and multi-asset wallet setup.
 */

import { v4 as uuid } from 'uuid';
import crypto from 'crypto';
import { store, Customer } from './store';
import { createCustomerWallets, refreshBalances } from './wallet.service';
import * as tatum from './tatum.service';
import { ENV } from '../config/env';

/**
 * Onboard a bank customer for crypto services.
 *
 * Flow:
 * 1. Verify KYC status (mock in demo)
 * 2. Generate pseudonymous externalId
 * 3. Create VAs for all supported currencies
 * 4. Generate deposit addresses
 * 5. Set up webhook subscriptions
 */
export async function onboardCustomer(bankCustomerId: string) {
  // Check if already onboarded
  const existing = store.getCustomerByBankId(bankCustomerId);
  if (existing) {
    throw new Error(`Customer ${bankCustomerId} already onboarded`);
  }

  // 1. KYC check (in production: call bank's core KYC system)
  console.log(`  Verifying KYC for ${bankCustomerId}...`);
  const kycStatus = 'APPROVED' as const; // Demo: always approved

  // 2. Generate pseudonymous external ID (never send real PII to Tatum)
  const externalId = crypto
    .createHash('sha256')
    .update(bankCustomerId + 'bank-salt-secret')
    .digest('hex')
    .substring(0, 24);

  // 3. Create customer record
  const customer: Customer = {
    id: uuid(),
    bankCustomerId,
    externalId,
    kycStatus,
    createdAt: new Date(),
  };
  store.customers.set(customer.id, customer);

  // 4. Create wallets for all currencies
  console.log(`  Creating multi-asset wallets...`);
  const { accounts, addresses } = await createCustomerWallets(customer.id, externalId);

  // 5. Subscribe to deposit webhooks for each VA
  console.log(`  Setting up deposit notifications...`);
  for (const va of accounts) {
    try {
      await tatum.subscribeToDeposits(
        va.tatumAccountId,
        `${ENV.WEBHOOK_BASE_URL}/deposit`
      );
    } catch (err) {
      // Non-fatal: subscriptions can be set up later
      console.log(`    Warning: Could not subscribe for ${va.currency}: ${(err as Error).message}`);
    }
  }

  return {
    customer,
    accounts: accounts.map(va => ({
      currency: va.currency,
      chain: va.chain,
      tatumAccountId: va.tatumAccountId,
      balance: va.balance,
    })),
    depositAddresses: addresses.map(addr => ({
      currency: addr.currency,
      address: addr.address,
      chain: addr.chain,
    })),
  };
}

/**
 * Get customer portfolio: all balances across all assets.
 */
export async function getPortfolio(customerId: string) {
  const customer = store.customers.get(customerId);
  if (!customer) throw new Error('Customer not found');

  const accounts = await refreshBalances(customerId);

  return {
    customerId: customer.bankCustomerId,
    assets: accounts.map(va => ({
      currency: va.currency,
      chain: va.chain,
      accountBalance: va.balance.accountBalance,
      availableBalance: va.balance.availableBalance,
    })),
    totalAssets: accounts.length,
  };
}

/**
 * Get transaction history for a customer.
 */
export async function getTransactionHistory(customerId: string) {
  // Return from local store
  const txs = store.getTransactionsByCustomer(customerId);

  // Also fetch from Tatum for completeness
  const vas = store.getVAsByCustomer(customerId);
  const tatumTxs: any[] = [];

  for (const va of vas) {
    try {
      const result = await tatum.getTransactionsByAccount(va.tatumAccountId);
      if (Array.isArray(result)) {
        tatumTxs.push(...result.map((tx: any) => ({
          ...tx,
          localCurrency: va.currency,
        })));
      }
    } catch {
      // VA may not have transactions yet
    }
  }

  return {
    localTransactions: txs,
    tatumLedgerTransactions: tatumTxs,
  };
}
