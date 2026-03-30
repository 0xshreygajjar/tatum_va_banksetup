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

/** Get which chain's xpub to use for a given currency */
export function getXpubChain(currency: string): string {
  const config = SUPPORTED_CURRENCIES[currency];
  if (!config) throw new Error(`Unsupported currency: ${currency}`);
  return config.parentChain || currency;
}
