/**
 * Transfer & Withdrawal Service
 *
 * Handles:
 * - Off-chain internal transfers (instant, free)
 * - On-chain withdrawals (with approval tiers)
 */

import { v4 as uuid } from 'uuid';
import { store, Transaction } from './store';
import * as tatum from './tatum.service';

/**
 * Internal transfer between two bank customers (off-chain).
 * Instant settlement, zero fees, no blockchain involved.
 */
export async function internalTransfer(
  senderCustomerId: string,
  recipientCustomerId: string,
  currency: string,
  amount: string
): Promise<{ reference: string; senderTx: Transaction; recipientTx: Transaction }> {
  // 1. Look up both customers' VAs
  const senderVA = store.getVAByCustomerAndCurrency(senderCustomerId, currency);
  const recipientVA = store.getVAByCustomerAndCurrency(recipientCustomerId, currency);

  if (!senderVA) throw new Error(`Sender has no ${currency} account`);
  if (!recipientVA) throw new Error(`Recipient has no ${currency} account`);

  // 2. Check balance
  const available = parseFloat(senderVA.balance.availableBalance);
  if (available < parseFloat(amount)) {
    throw new Error(`Insufficient balance: ${available} ${currency} available, ${amount} requested`);
  }

  // 3. Execute off-chain transfer via Tatum
  const paymentId = `TRANSFER_${Date.now()}`;
  const result = await tatum.offchainTransfer(
    senderVA.tatumAccountId,
    recipientVA.tatumAccountId,
    amount,
    paymentId
  );

  // 4. Record locally
  const senderTx: Transaction = {
    id: uuid(),
    customerId: senderCustomerId,
    type: 'INTERNAL_SEND',
    currency,
    amount: `-${amount}`,
    status: 'COMPLETED',
    tatumReference: result.reference,
    counterCustomerId: recipientCustomerId,
    createdAt: new Date(),
  };

  const recipientTx: Transaction = {
    id: uuid(),
    customerId: recipientCustomerId,
    type: 'INTERNAL_RECEIVE',
    currency,
    amount,
    status: 'COMPLETED',
    tatumReference: result.reference,
    counterCustomerId: senderCustomerId,
    createdAt: new Date(),
  };

  store.transactions.push(senderTx, recipientTx);

  // 5. Refresh balances
  const updatedSender = await tatum.getVirtualAccount(senderVA.tatumAccountId);
  const updatedRecipient = await tatum.getVirtualAccount(recipientVA.tatumAccountId);
  senderVA.balance = updatedSender.balance;
  recipientVA.balance = updatedRecipient.balance;

  return { reference: result.reference, senderTx, recipientTx };
}

/**
 * Determine approval tier for a withdrawal amount.
 */
function getApprovalTier(amountUsd: number): { tier: string; autoApprove: boolean; requiredApprovals: number } {
  if (amountUsd < 10_000) return { tier: 'AUTO', autoApprove: true, requiredApprovals: 0 };
  if (amountUsd < 100_000) return { tier: 'SINGLE', autoApprove: false, requiredApprovals: 1 };
  if (amountUsd < 1_000_000) return { tier: 'MULTI_2OF3', autoApprove: false, requiredApprovals: 2 };
  return { tier: 'MULTI_3OF5_DELAYED', autoApprove: false, requiredApprovals: 3 };
}

/**
 * Initiate a withdrawal to an external blockchain address.
 *
 * For the demo, we use the manual 3-step withdrawal process
 * which works for any currency without needing the mnemonic
 * in the API call (production pattern: KMS signatureId).
 */
export async function initiateWithdrawal(
  customerId: string,
  currency: string,
  amount: string,
  destinationAddress: string
): Promise<Transaction> {
  // 1. Look up VA
  const va = store.getVAByCustomerAndCurrency(customerId, currency);
  if (!va) throw new Error(`No ${currency} account found`);

  // 2. Check balance
  const available = parseFloat(va.balance.availableBalance);
  if (available < parseFloat(amount)) {
    throw new Error(`Insufficient balance: ${available} ${currency} available`);
  }

  // 3. Determine approval tier (demo: assume $1 = 1 unit for simplicity)
  const tier = getApprovalTier(parseFloat(amount) * 30_000); // rough USD estimate
  console.log(`    Approval tier: ${tier.tier} (${tier.requiredApprovals} approvals needed)`);

  // 4. Create local transaction record
  const tx: Transaction = {
    id: uuid(),
    customerId,
    type: 'WITHDRAWAL',
    currency,
    amount: `-${amount}`,
    status: tier.autoApprove ? 'PENDING' : 'PENDING',
    counterAddress: destinationAddress,
    createdAt: new Date(),
  };
  store.transactions.push(tx);

  // 5. For demo: use store withdrawal (manual method)
  // This debits the VA immediately and queues for on-chain processing
  if (tier.autoApprove) {
    try {
      console.log(`    Submitting withdrawal to Tatum...`);
      const result = await tatum.storeWithdrawal(
        va.tatumAccountId,
        destinationAddress,
        amount,
        currency
      );
      tx.tatumReference = result.id;
      tx.status = 'CONFIRMING';
      console.log(`    Withdrawal queued: ${result.id}`);

      // In production: KMS would pick this up, verify against Authorization Ledger,
      // sign in HSM, and broadcast. For the demo, we mark it as confirming.
    } catch (err) {
      tx.status = 'FAILED';
      console.log(`    Withdrawal failed: ${(err as Error).message}`);
    }
  } else {
    console.log(`    Withdrawal requires ${tier.requiredApprovals} approval(s) before processing`);
  }

  return tx;
}
