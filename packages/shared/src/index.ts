// ─── Shared Types: Used by both API and Web ──────────────────────

export interface Customer {
  id: string;
  bankCustomerId: string;
  externalId: string;
  kycStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  createdAt: string;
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

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'INTERNAL_SEND' | 'INTERNAL_RECEIVE' | 'BUY';
export type TransactionStatus = 'PENDING' | 'CONFIRMING' | 'COMPLETED' | 'FAILED';

export interface Transaction {
  id: string;
  customerId: string;
  type: TransactionType;
  currency: string;
  amount: string;
  status: TransactionStatus;
  tatumReference?: string;
  blockchainTxId?: string;
  counterAddress?: string;
  counterCustomerId?: string;
  createdAt: string;
}

export interface AssetBalance {
  currency: string;
  chain: string;
  accountBalance: string;
  availableBalance: string;
}

export interface Portfolio {
  customerId: string;
  assets: AssetBalance[];
  totalAssets: number;
}

export interface ChainConfig {
  chain: string;
  type: 'UTXO' | 'EVM' | 'ERC20';
  nativeAsset: string;
  parentChain?: string;
  contractAddress?: string;
  confirmations: { standard: number; large: number };
  largeThresholdUsd: number;
}

export const SUPPORTED_CURRENCIES: Record<string, ChainConfig> = {
  BTC: {
    chain: 'bitcoin',
    type: 'UTXO',
    nativeAsset: 'BTC',
    confirmations: { standard: 6, large: 12 },
    largeThresholdUsd: 50_000,
  },
  ETH: {
    chain: 'ethereum',
    type: 'EVM',
    nativeAsset: 'ETH',
    confirmations: { standard: 12, large: 32 },
    largeThresholdUsd: 50_000,
  },
  USDC: {
    chain: 'ethereum',
    type: 'ERC20',
    nativeAsset: 'ETH',
    parentChain: 'ETH',
    contractAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    confirmations: { standard: 12, large: 32 },
    largeThresholdUsd: 50_000,
  },
  USDT: {
    chain: 'ethereum',
    type: 'ERC20',
    nativeAsset: 'ETH',
    parentChain: 'ETH',
    contractAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    confirmations: { standard: 12, large: 32 },
    largeThresholdUsd: 50_000,
  },
};

// ─── API Request/Response Types ──────────────────────────────────

export interface OnboardRequest {
  bankCustomerId: string;
}

export interface OnboardResponse {
  message: string;
  customer: Customer;
  accounts: { currency: string; chain: string; tatumAccountId: string; balance: { accountBalance: string; availableBalance: string } }[];
  depositAddresses: { currency: string; address: string; chain: string }[];
}

export interface TransferRequest {
  senderCustomerId: string;
  recipientCustomerId: string;
  currency: string;
  amount: string;
}

export interface WithdrawalRequest {
  customerId: string;
  currency: string;
  amount: string;
  destinationAddress: string;
}

export interface DepositAddressResponse {
  currency: string;
  chain: string;
  address: string;
  note: string;
}

export interface AdminState {
  customers: Customer[];
  virtualAccounts: VirtualAccount[];
  depositAddresses: DepositAddress[];
  transactions: Transaction[];
  masterWallets: { chain: string; xpub: string }[];
  webhookEvents: { id: string; type: string; payload: any; processed: boolean; receivedAt: string }[];
}

// Currency display helpers
export const CURRENCY_ICONS: Record<string, string> = {
  BTC: '₿',
  ETH: 'Ξ',
  USDC: '$',
  USDT: '₮',
};

export const CURRENCY_COLORS: Record<string, string> = {
  BTC: '#F7931A',
  ETH: '#627EEA',
  USDC: '#2775CA',
  USDT: '#26A17B',
};

export const CURRENCY_NAMES: Record<string, string> = {
  BTC: 'Bitcoin',
  ETH: 'Ethereum',
  USDC: 'USD Coin',
  USDT: 'Tether',
};
