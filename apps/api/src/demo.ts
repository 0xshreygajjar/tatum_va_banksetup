/**
 * Interactive Demo Script
 *
 * Walks through the complete customer journey:
 * 1. Initialize master wallets (BTC + ETH)
 * 2. Onboard two customers (Alice + Bob) with multi-asset wallets
 * 3. Show deposit addresses for all assets
 * 4. Simulate a deposit (shows how webhooks work)
 * 5. Internal transfer: Alice sends ETH to Bob (off-chain, instant)
 * 6. Initiate a withdrawal: Bob sends BTC to external address
 * 7. Show portfolio and transaction history
 *
 * Run: npm run demo
 */

import { ENV } from './config/env';
import { initMasterWallets } from './services/wallet.service';
import * as customerService from './services/customer.service';
import * as transferService from './services/transfer.service';
import { store } from './services/store';

const DIVIDER = '='.repeat(60);
const SECTION = '-'.repeat(40);

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function demo() {
  console.log('\n' + DIVIDER);
  console.log('  BANK CRYPTO SERVICES - TATUM INTEGRATION DEMO');
  console.log('  Complete Customer Journey Walkthrough');
  console.log(DIVIDER + '\n');

  // ─── Pre-flight Check ──────────────────────────────────────────

  if (!ENV.TATUM_API_KEY) {
    console.log('ERROR: No TATUM_API_KEY found.');
    console.log('');
    console.log('To run this demo:');
    console.log('  1. Sign up at https://dashboard.tatum.io');
    console.log('  2. Copy your testnet API key');
    console.log('  3. Create .env file: cp .env.example .env');
    console.log('  4. Paste your key in .env as TATUM_API_KEY=...');
    console.log('  5. Run: npm run demo');
    process.exit(1);
  }

  // ─── Step 1: Initialize Master Wallets ─────────────────────────

  console.log('STEP 1: Initialize Master Wallets');
  console.log(SECTION);
  console.log('Generating HD wallets for each blockchain...');
  console.log('(In production: mnemonics generated inside HSM, never exposed)\n');

  await initMasterWallets();

  const btcWallet = store.masterWallets.get('bitcoin')!;
  const ethWallet = store.masterWallets.get('ethereum')!;

  console.log(`\n  BTC Master xpub: ${btcWallet.xpub.substring(0, 40)}...`);
  console.log(`  ETH Master xpub: ${ethWallet.xpub.substring(0, 40)}...`);
  console.log(`\n  Key insight: ONE xpub per chain derives UNLIMITED customer addresses.`);
  console.log(`  ERC-20 tokens (USDC, USDT) share the ETH xpub.\n`);

  await sleep(1000);

  // ─── Step 2: Onboard Alice ─────────────────────────────────────

  console.log('\nSTEP 2: Onboard Alice (Customer #1)');
  console.log(SECTION);
  console.log('Creating Virtual Accounts for: BTC, ETH, USDC, USDT\n');

  const alice = await customerService.onboardCustomer('ALICE_BANK_001');

  console.log(`\n  Alice's customer ID: ${alice.customer.id}`);
  console.log(`  Pseudonymous external ID: ${alice.customer.externalId} (sent to Tatum, not real name)\n`);

  console.log('  Virtual Accounts created:');
  for (const acc of alice.accounts) {
    console.log(`    ${acc.currency.padEnd(6)} | Chain: ${acc.chain.padEnd(10)} | VA: ${acc.tatumAccountId}`);
  }

  console.log('\n  Deposit Addresses:');
  for (const addr of alice.depositAddresses) {
    console.log(`    ${addr.currency.padEnd(6)} | ${addr.address}`);
  }

  // Highlight shared address
  const aliceEthAddr = alice.depositAddresses.find(a => a.currency === 'ETH')?.address;
  const aliceUsdcAddr = alice.depositAddresses.find(a => a.currency === 'USDC')?.address;
  if (aliceEthAddr && aliceUsdcAddr) {
    console.log(`\n  Notice: ETH and USDC share the SAME address!`);
    console.log(`  ETH address:  ${aliceEthAddr}`);
    console.log(`  USDC address: ${aliceUsdcAddr}`);
    console.log(`  Tatum identifies the asset by the ERC-20 contract address in the transaction.`);
  }

  await sleep(1000);

  // ─── Step 3: Onboard Bob ───────────────────────────────────────

  console.log('\n\nSTEP 3: Onboard Bob (Customer #2)');
  console.log(SECTION);
  console.log('Same process -- different customer, different addresses, same xpubs.\n');

  const bob = await customerService.onboardCustomer('BOB_BANK_002');

  console.log(`\n  Bob's customer ID: ${bob.customer.id}`);
  console.log('\n  Deposit Addresses:');
  for (const addr of bob.depositAddresses) {
    console.log(`    ${addr.currency.padEnd(6)} | ${addr.address}`);
  }

  console.log(`\n  Both Alice and Bob's addresses are derived from the SAME master xpub.`);
  console.log(`  The bank controls ALL addresses via the master mnemonic in the HSM.`);

  await sleep(1000);

  // ─── Step 4: Simulated Deposit ─────────────────────────────────

  console.log('\n\nSTEP 4: Deposit Flow (How It Works)');
  console.log(SECTION);

  const aliceBtcAddr = alice.depositAddresses.find(a => a.currency === 'BTC')?.address;

  console.log(`  To deposit BTC to Alice's account:`);
  console.log(`  1. External sender sends BTC to: ${aliceBtcAddr}`);
  console.log(`  2. Bitcoin network confirms (6 blocks, ~60 minutes)`);
  console.log(`  3. Tatum detects the deposit, credits Alice's Virtual Account`);
  console.log(`  4. Tatum sends webhook to bank's server:`);
  console.log(`     POST ${ENV.WEBHOOK_BASE_URL}/deposit`);
  console.log(`     {`);
  console.log(`       "address": "${aliceBtcAddr}",`);
  console.log(`       "amount": "0.001",`);
  console.log(`       "asset": "BTC",`);
  console.log(`       "txId": "abc123...",`);
  console.log(`       "counterAddress": "1ExternalSender...",`);
  console.log(`       "type": "native",`);
  console.log(`       "chain": "bitcoin-testnet"`);
  console.log(`     }`);
  console.log(`  5. Bank screens counterAddress (sanctions/AML)`);
  console.log(`  6. Alice sees "Deposit received: 0.001 BTC" in her app\n`);

  console.log(`  For ERC-20 tokens (USDC) on the SAME Ethereum address:`);
  console.log(`  - Same address: ${aliceEthAddr}`);
  console.log(`  - Webhook payload has "type": "erc20" and "contractAddress": "0xA0b8..."`);
  console.log(`  - Tatum routes it to Alice's USDC Virtual Account, not ETH\n`);

  console.log(`  NOTE: On testnet, use Tatum faucets to send test crypto:`);
  console.log(`  BTC: https://tatum.io/faucets/bitcoin`);
  console.log(`  ETH: https://tatum.io/faucets/sepolia`);

  await sleep(1000);

  // ─── Step 5: Internal Transfer ─────────────────────────────────

  console.log('\n\nSTEP 5: Internal Transfer (Alice -> Bob, Off-Chain)');
  console.log(SECTION);
  console.log('  This is the off-chain magic: instant, free, no blockchain.\n');

  // NOTE: This will only work if Alice has a balance (from a real deposit).
  // For demo purposes, we show the flow and handle the "no balance" case gracefully.

  try {
    console.log('  Attempting: Alice sends 0.0001 ETH to Bob...');
    const transfer = await transferService.internalTransfer(
      alice.customer.id,
      bob.customer.id,
      'ETH',
      '0.0001'
    );

    console.log(`\n  SUCCESS! Transfer completed instantly.`);
    console.log(`  Tatum reference: ${transfer.reference}`);
    console.log(`  No blockchain transaction. No fees. No confirmation wait.`);
    console.log(`  Both VAs updated in the same atomic operation.`);
  } catch (err) {
    console.log(`  Transfer skipped: ${(err as Error).message}`);
    console.log(`  (This is expected if no deposits have been made yet.)`);
    console.log(`\n  HOW IT WOULD WORK WITH A BALANCE:`);
    console.log(`  1. Bank calls: POST /v3/ledger/transaction`);
    console.log(`     { senderAccountId: "${alice.accounts[1]?.tatumAccountId}",`);
    console.log(`       recipientAccountId: "${bob.accounts[1]?.tatumAccountId}",`);
    console.log(`       amount: "0.5" }`);
    console.log(`  2. Tatum debits Alice's VA, credits Bob's VA atomically`);
    console.log(`  3. Both customers see updated balances < 1 second`);
    console.log(`  4. Zero blockchain fees, zero confirmation time`);
  }

  await sleep(1000);

  // ─── Step 6: Withdrawal ────────────────────────────────────────

  console.log('\n\nSTEP 6: Withdrawal (Bob sends BTC to external address)');
  console.log(SECTION);

  const externalBtcAddress = 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx'; // testnet address

  try {
    console.log(`  Bob withdraws 0.0001 BTC to: ${externalBtcAddress}\n`);
    const withdrawal = await transferService.initiateWithdrawal(
      bob.customer.id,
      'BTC',
      '0.0001',
      externalBtcAddress
    );

    console.log(`\n  Withdrawal status: ${withdrawal.status}`);
    console.log(`  Transaction ID: ${withdrawal.id}`);
  } catch (err) {
    console.log(`  Withdrawal skipped: ${(err as Error).message}`);
    console.log(`  (Expected if no balance -- requires a real testnet deposit first.)`);
    console.log(`\n  HOW WITHDRAWAL WORKS:`);
    console.log(`  1. Customer submits withdrawal + MFA + address whitelist check`);
    console.log(`  2. Middleware writes Authorization Record (signed, tamper-evident)`);
    console.log(`  3. Tatum API call: POST /v3/offchain/bitcoin/transfer`);
    console.log(`     { senderAccountId: "...", address: "${externalBtcAddress}",`);
    console.log(`       amount: "0.0001", signatureId: "kms-ref-123" }`);
    console.log(`  4. KMS daemon polls, verifies against Authorization Ledger`);
    console.log(`  5. HSM signs transaction (private key never leaves HSM)`);
    console.log(`  6. KMS broadcasts to Bitcoin network`);
    console.log(`  7. Webhook: KMS_COMPLETED_TX -> bank updates status -> notify Bob`);
  }

  await sleep(1000);

  // ─── Step 7: Portfolio View ────────────────────────────────────

  console.log('\n\nSTEP 7: Portfolio View');
  console.log(SECTION);

  try {
    const alicePortfolio = await customerService.getPortfolio(alice.customer.id);
    console.log(`\n  Alice's Portfolio:`);
    for (const asset of alicePortfolio.assets) {
      console.log(`    ${asset.currency.padEnd(6)} | Balance: ${asset.accountBalance.padStart(15)} | Available: ${asset.availableBalance.padStart(15)} | Chain: ${asset.chain}`);
    }
  } catch (err) {
    console.log(`  Could not fetch portfolio: ${(err as Error).message}`);
  }

  try {
    const bobPortfolio = await customerService.getPortfolio(bob.customer.id);
    console.log(`\n  Bob's Portfolio:`);
    for (const asset of bobPortfolio.assets) {
      console.log(`    ${asset.currency.padEnd(6)} | Balance: ${asset.accountBalance.padStart(15)} | Available: ${asset.availableBalance.padStart(15)} | Chain: ${asset.chain}`);
    }
  } catch (err) {
    console.log(`  Could not fetch portfolio: ${(err as Error).message}`);
  }

  // ─── Step 8: Multi-Asset Omnibus Summary ───────────────────────

  console.log('\n\nSTEP 8: Omnibus Wallet Architecture Summary');
  console.log(SECTION);

  console.log(`
  BITCOIN CHAIN:
    Master Mnemonic: [HSM Slot 1 - BTC]
    Master xpub:     ${btcWallet.xpub.substring(0, 30)}...
    Alice BTC addr:  ${aliceBtcAddr}
    Bob BTC addr:    ${bob.depositAddresses.find(a => a.currency === 'BTC')?.address}
    Omnibus wallet:  All BTC swept here for withdrawals

  ETHEREUM CHAIN:
    Master Mnemonic: [HSM Slot 2 - ETH]
    Master xpub:     ${ethWallet.xpub.substring(0, 30)}...
    Alice ETH addr:  ${aliceEthAddr} (also receives USDC + USDT)
    Bob ETH addr:    ${bob.depositAddresses.find(a => a.currency === 'ETH')?.address} (also receives USDC + USDT)
    Omnibus wallet:  All ETH/USDC/USDT swept here

  KEY POINTS:
    - One mnemonic per chain (BTC and ETH are separate HSM slots)
    - ERC-20 tokens (USDC, USDT) share the ETH address
    - Tatum distinguishes tokens by smart contract address
    - Off-chain transfers between customers are instant + free
    - On-chain withdrawals go from the omnibus master wallet
    - Gas for ERC-20 withdrawals is paid in ETH from the omnibus
  `);

  // ─── Summary ───────────────────────────────────────────────────

  console.log('\n' + DIVIDER);
  console.log('  DEMO COMPLETE');
  console.log(DIVIDER);
  console.log(`
  What was demonstrated:
    1. Master wallet generation (BTC + ETH chains)
    2. Multi-asset customer onboarding (4 currencies: BTC, ETH, USDC, USDT)
    3. Deposit address generation (unique per customer, shared for ERC-20s)
    4. Deposit flow with webhook handling
    5. Off-chain internal transfers (instant, free)
    6. On-chain withdrawal with approval tiers
    7. Portfolio view across all assets

  To test with real testnet crypto:
    1. Start the server:  npm run dev
    2. Use ngrok:         ngrok http 3000
    3. Set WEBHOOK_BASE_URL in .env to your ngrok URL
    4. Onboard a customer via POST /api/customers/onboard
    5. Send testnet BTC/ETH to the deposit address
    6. Watch the webhook arrive and balance update!

  Production differences:
    - Mnemonics generated in FIPS 140-2 Level 3 HSM (not Tatum API)
    - KMS daemon with HSM signing (not mnemonic in API calls)
    - Multi-signature wallets for hot wallet
    - PostgreSQL + Redis (not in-memory store)
    - Full compliance pipeline (sanctions screening, Travel Rule)
    - Zero-trust service mesh with mTLS
  `);
}

demo().catch(err => {
  console.error('Demo failed:', err);
  process.exit(1);
});
