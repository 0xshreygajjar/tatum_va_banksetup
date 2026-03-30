/**
 * REST API Routes
 *
 * All customer-facing endpoints for the bank's crypto services.
 */

import { Router, Request, Response } from 'express';
import * as customerService from '../services/customer.service';
import * as transferService from '../services/transfer.service';
import * as walletService from '../services/wallet.service';
import { store } from '../services/store';

const router = Router();

// ─── Customer Onboarding ─────────────────────────────────────────

router.post('/customers/onboard', async (req: Request, res: Response) => {
  try {
    const { bankCustomerId } = req.body;
    if (!bankCustomerId) {
      res.status(400).json({ error: 'bankCustomerId is required' });
      return;
    }

    console.log(`\n=== Onboarding customer: ${bankCustomerId} ===`);
    const result = await customerService.onboardCustomer(bankCustomerId);

    res.json({
      message: 'Customer onboarded successfully',
      ...result,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── Portfolio (All Balances) ────────────────────────────────────

router.get('/customers/:id/portfolio', async (req: Request, res: Response) => {
  try {
    const portfolio = await customerService.getPortfolio(req.params.id);
    res.json(portfolio);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── Transaction History ─────────────────────────────────────────

router.get('/customers/:id/transactions', async (req: Request, res: Response) => {
  try {
    const history = await customerService.getTransactionHistory(req.params.id);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── Get Deposit Address ─────────────────────────────────────────

router.get('/customers/:id/deposit-address/:currency', (req: Request, res: Response) => {
  try {
    const { id, currency } = req.params;
    const addr = walletService.getDepositAddress(id, currency.toUpperCase());

    if (!addr) {
      res.status(404).json({ error: `No ${currency} address found for customer` });
      return;
    }

    res.json({
      currency: addr.currency,
      chain: addr.chain,
      address: addr.address,
      note: addr.currency === 'BTC'
        ? 'Send BTC to this address'
        : `Send ${addr.currency} (on ${addr.chain}) to this address`,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── Internal Transfer ───────────────────────────────────────────

router.post('/transfers', async (req: Request, res: Response) => {
  try {
    const { senderCustomerId, recipientCustomerId, currency, amount } = req.body;

    if (!senderCustomerId || !recipientCustomerId || !currency || !amount) {
      res.status(400).json({ error: 'senderCustomerId, recipientCustomerId, currency, and amount are required' });
      return;
    }

    console.log(`\n=== Internal Transfer: ${amount} ${currency} ===`);
    console.log(`  From: ${senderCustomerId} --> To: ${recipientCustomerId}`);

    const result = await transferService.internalTransfer(
      senderCustomerId,
      recipientCustomerId,
      currency,
      amount
    );

    res.json({
      message: `Transferred ${amount} ${currency} instantly (off-chain)`,
      reference: result.reference,
      senderTransaction: result.senderTx,
      recipientTransaction: result.recipientTx,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── Withdrawal ──────────────────────────────────────────────────

router.post('/withdrawals', async (req: Request, res: Response) => {
  try {
    const { customerId, currency, amount, destinationAddress } = req.body;

    if (!customerId || !currency || !amount || !destinationAddress) {
      res.status(400).json({ error: 'customerId, currency, amount, and destinationAddress are required' });
      return;
    }

    console.log(`\n=== Withdrawal: ${amount} ${currency} ===`);
    console.log(`  Customer: ${customerId}`);
    console.log(`  To: ${destinationAddress}`);

    const tx = await transferService.initiateWithdrawal(
      customerId,
      currency,
      amount,
      destinationAddress
    );

    res.json({
      message: `Withdrawal initiated for ${amount} ${currency}`,
      transaction: tx,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── Admin: View All State (Debug) ───────────────────────────────

router.get('/admin/state', (_req: Request, res: Response) => {
  res.json({
    customers: [...store.customers.values()],
    virtualAccounts: [...store.virtualAccounts.values()],
    depositAddresses: [...store.depositAddresses.values()],
    transactions: store.transactions,
    masterWallets: [...store.masterWallets.values()].map(w => ({
      chain: w.chain,
      xpub: w.xpub.substring(0, 30) + '...',
      // Never expose mnemonic, even in debug
    })),
    webhookEvents: [...store.webhookEvents.values()],
  });
});

export default router;
