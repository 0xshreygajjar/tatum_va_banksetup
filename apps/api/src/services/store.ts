/**
 * In-Memory Store for Demo
 * In production, this would be PostgreSQL + Redis
 */

export interface Customer {
  id: string;
  bankCustomerId: string;
  externalId: string;
  kycStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  createdAt: Date;
}

export interface VirtualAccount {
  id: string;
  customerId: string;
  tatumAccountId: string;
  currency: string;
  chain: string;
  xpub: string;
  balance: { accountBalance: string; availableBalance: string };
  status: 'ACTIVE' | 'FROZEN';
}

export interface DepositAddress {
  virtualAccountId: string;
  address: string;
  derivationKey: number;
  chain: string;
  currency: string;
}

export interface Transaction {
  id: string;
  customerId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'INTERNAL_SEND' | 'INTERNAL_RECEIVE' | 'BUY';
  currency: string;
  amount: string;
  status: 'PENDING' | 'CONFIRMING' | 'COMPLETED' | 'FAILED';
  tatumReference?: string;
  blockchainTxId?: string;
  counterAddress?: string;
  counterCustomerId?: string;
  createdAt: Date;
}

export interface MasterWallet {
  chain: string;
  xpub: string;
  mnemonic: string; // In production: stored in HSM, NEVER in memory
  masterAddress?: string;
}

export interface WebhookEvent {
  id: string;
  type: string;
  payload: any;
  processed: boolean;
  receivedAt: Date;
}

class InMemoryStore {
  customers: Map<string, Customer> = new Map();
  virtualAccounts: Map<string, VirtualAccount> = new Map();
  depositAddresses: Map<string, DepositAddress> = new Map();
  transactions: Transaction[] = [];
  masterWallets: Map<string, MasterWallet> = new Map();
  webhookEvents: Map<string, WebhookEvent> = new Map();

  // Lookup helpers
  getCustomerByBankId(bankId: string): Customer | undefined {
    return [...this.customers.values()].find(c => c.bankCustomerId === bankId);
  }

  getVAsByCustomer(customerId: string): VirtualAccount[] {
    return [...this.virtualAccounts.values()].filter(va => va.customerId === customerId);
  }

  getVAByCustomerAndCurrency(customerId: string, currency: string): VirtualAccount | undefined {
    return [...this.virtualAccounts.values()].find(
      va => va.customerId === customerId && va.currency === currency
    );
  }

  getDepositAddressesByVA(vaId: string): DepositAddress[] {
    return [...this.depositAddresses.values()].filter(da => da.virtualAccountId === vaId);
  }

  getDepositAddressByAddress(address: string): DepositAddress | undefined {
    return [...this.depositAddresses.values()].find(da => da.address === address);
  }

  getTransactionsByCustomer(customerId: string): Transaction[] {
    return this.transactions.filter(tx => tx.customerId === customerId);
  }
}

export const store = new InMemoryStore();
