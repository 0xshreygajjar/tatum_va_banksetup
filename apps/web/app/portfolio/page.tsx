'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { getCustomerId } from '@/lib/store';
import Link from 'next/link';

const CURRENCY_COLORS: Record<string, string> = {
  BTC: 'border-l-orange-500',
  ETH: 'border-l-indigo-500',
  USDC: 'border-l-blue-500',
  USDT: 'border-l-green-500',
};

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<any>(null);
  const [addresses, setAddresses] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const customerId = getCustomerId();

  useEffect(() => {
    if (!customerId) { setLoading(false); return; }

    async function load() {
      try {
        const p: any = await api.getPortfolio(customerId!);
        setPortfolio(p);

        const addrMap: Record<string, any> = {};
        for (const asset of p.assets) {
          try {
            addrMap[asset.currency] = await api.getDepositAddress(customerId!, asset.currency);
          } catch { /* no address yet */ }
        }
        setAddresses(addrMap);
      } catch { /* error */ }
      setLoading(false);
    }
    load();
  }, [customerId]);

  if (!customerId) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">No customer loaded.</p>
        <Link href="/onboard" className="text-blue-600 hover:underline">Onboard a customer first</Link>
      </div>
    );
  }

  if (loading) return <div className="text-gray-400 animate-pulse">Loading...</div>;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Portfolio</h1>

      <div className="space-y-4">
        {portfolio?.assets?.map((asset: any) => (
          <div
            key={asset.currency}
            className={`bg-white rounded-xl shadow p-6 border-l-4 ${CURRENCY_COLORS[asset.currency] || 'border-l-gray-400'}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold">{asset.currency}</h2>
                <span className="text-xs text-gray-400">{asset.chain}</span>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold">{parseFloat(asset.accountBalance).toFixed(8)}</div>
                <div className="text-xs text-gray-400">Available: {parseFloat(asset.availableBalance).toFixed(8)}</div>
              </div>
            </div>

            {addresses[asset.currency] && (
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">Deposit Address</div>
                <code className="text-xs text-gray-700 break-all select-all">
                  {addresses[asset.currency].address}
                </code>
                <div className="text-xs text-gray-400 mt-1">
                  {addresses[asset.currency].note}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
