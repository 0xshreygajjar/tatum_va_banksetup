/**
 * Wallet Service
 *
 * Manages master wallet generation, Virtual Account creation,
 * and deposit address derivation for all supported currencies.
 */

import { v4 as uuid } from 'uuid';
import { store, MasterWallet, VirtualAccount, DepositAddress } from './store';
import { SUPPORTED_CURRENCIES, getXpubChain } from '../config/chains';
import * as tatum from './tatum.service';

/**
 * Initialize master wallets for each chain (one-time setup).
 * In production: mnemonics generated in HSM, only xpub leaves HSM.
 */
export async function initMasterWallets(): Promise<void> {
  const chains = ['bitcoin', 'ethereum'] as const;

  for (const chain of chains) {
    if (store.masterWallets.has(chain)) {
      console.log(`  Master wallet already exists for ${chain}`);
      continue;
    }

    console.log(`  Generating master wallet for ${chain}...`);
    const wallet = await tatum.generateWallet(chain);

    const masterWallet: MasterWallet = {
      chain,
      xpub: wallet.xpub,
      mnemonic: wallet.mnemonic, // DEMO ONLY - production uses HSM
    };

    store.masterWallets.set(chain, masterWallet);
    console.log(`  ${chain} xpub: ${wallet.xpub.substring(0, 30)}...`);
  }
}

/**
 * Get the xpub for a given currency.
 * ERC-20 tokens (USDC, USDT) use the Ethereum xpub.
 */
function getXpubForCurrency(currency: string): string {
  const chainKey = getXpubChain(currency);
  const chainMap: Record<string, string> = { BTC: 'bitcoin', ETH: 'ethereum' };
  const chain = chainMap[chainKey];
  const wallet = store.masterWallets.get(chain);
  if (!wallet) throw new Error(`Master wallet not initialized for ${chain}`);
  return wallet.xpub;
}

/**
 * Create Virtual Accounts for all supported currencies for a customer.
 * Returns the created VAs with their deposit addresses.
 */
export async function createCustomerWallets(
  customerId: string,
  externalId: string
): Promise<{ accounts: VirtualAccount[]; addresses: DepositAddress[] }> {
  const accounts: VirtualAccount[] = [];
  const addresses: DepositAddress[] = [];
  const createdEthAddress: string | null = null;

  for (const [currency, config] of Object.entries(SUPPORTED_CURRENCIES)) {
    const xpub = getXpubForCurrency(currency);

    // 1. Create Virtual Account
    console.log(`    Creating ${currency} Virtual Account...`);
    const vaResult = await tatum.createVirtualAccount(currency, xpub, externalId);

    const va: VirtualAccount = {
      id: uuid(),
      customerId,
      tatumAccountId: vaResult.id,
      currency,
      chain: config.chain,
      xpub,
      balance: vaResult.balance,
      status: 'ACTIVE',
    };
    store.virtualAccounts.set(va.id, va);
    accounts.push(va);

    // 2. Generate deposit address
    // For ERC-20 tokens, Tatum assigns the same ETH address automatically
    console.log(`    Generating ${currency} deposit address...`);
    const addrResult = await tatum.generateDepositAddress(vaResult.id);

    const addr: DepositAddress = {
      virtualAccountId: va.id,
      address: addrResult.address,
      derivationKey: addrResult.derivationKey,
      chain: config.chain,
      currency,
    };
    store.depositAddresses.set(`${va.id}:${addrResult.address}`, addr);
    addresses.push(addr);

    console.log(`    ${currency} address: ${addrResult.address}`);
  }

  return { accounts, addresses };
}

/**
 * Refresh VA balances from Tatum for a customer.
 */
export async function refreshBalances(customerId: string): Promise<VirtualAccount[]> {
  const vas = store.getVAsByCustomer(customerId);

  for (const va of vas) {
    const updated = await tatum.getVirtualAccount(va.tatumAccountId);
    va.balance = updated.balance;
  }

  return vas;
}

/**
 * Get deposit address for a specific customer + currency.
 */
export function getDepositAddress(customerId: string, currency: string): DepositAddress | undefined {
  const va = store.getVAByCustomerAndCurrency(customerId, currency);
  if (!va) return undefined;
  const addresses = store.getDepositAddressesByVA(va.id);
  return addresses[0];
}
