'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { getCustomerId, getBankCustomerId } from '@/lib/store';
import Link from 'next/link';

const CURRENCY_COLORS: Record<string, string> = {
  BTC: 'bg-orange-500',
  ETH: 'bg-indigo-500',
  USDC: 'bg-blue-500',
  USDT: 'bg-green-500',
};

const CURRENCY_ICONS: Record<string, string> = {
  BTC: '\u20BF',
  ETH: '\u039E',
  USDC: '$',
  USDT: '\u20AE',
};

export default function DashboardPage() {
  const [portfolio, setPortfolio] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const customerId = getCustomerId();
  const bankId = getBankCustomerId();

  useEffect(() => {
    if (!customerId) {
      setLoading(false);
      return;
    }
    api.getPortfolio(customerId)
      .then(setPortfolio)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [customerId]);

  if (!customerId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Welcome to Bank Crypto</h1>
          <p className="text-gray-500 mb-6">Onboard a customer to get started.</p>
          <Link
            href="/onboard"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            Onboard Customer
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="text-gray-400 animate-pulse">Loading portfolio...</div>;
  }

  if (error) {
    return <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-500 text-sm">Customer: {bankId}</p>
        </div>
        <Link
          href="/onboard"
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          Switch Customer
        </Link>
      </div>

      {/* Asset Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {portfolio?.assets?.map((asset: any) => (
          <div key={asset.currency} className="bg-white rounded-xl shadow p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 ${CURRENCY_COLORS[asset.currency] || 'bg-gray-500'} rounded-full flex items-center justify-center text-white font-bold text-lg`}>
                {CURRENCY_ICONS[asset.currency] || asset.currency[0]}
              </div>
              <div>
                <div className="font-semibold">{asset.currency}</div>
                <div className="text-xs text-gray-400">{asset.chain}</div>
              </div>
            </div>
            <div className="text-2xl font-bold">{parseFloat(asset.accountBalance).toFixed(6)}</div>
            <div className="text-xs text-gray-400 mt-1">
              Available: {parseFloat(asset.availableBalance).toFixed(6)}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link href="/receive" className="bg-white rounded-xl shadow p-4 text-center hover:shadow-md transition-shadow">
          <div className="text-2xl mb-1">&lt;</div>
          <div className="text-sm font-medium">Receive</div>
          <div className="text-xs text-gray-400">Get deposit address</div>
        </Link>
        <Link href="/send" className="bg-white rounded-xl shadow p-4 text-center hover:shadow-md transition-shadow">
          <div className="text-2xl mb-1">&gt;</div>
          <div className="text-sm font-medium">Send</div>
          <div className="text-xs text-gray-400">Internal transfer</div>
        </Link>
        <Link href="/withdraw" className="bg-white rounded-xl shadow p-4 text-center hover:shadow-md transition-shadow">
          <div className="text-2xl mb-1">^</div>
          <div className="text-sm font-medium">Withdraw</div>
          <div className="text-xs text-gray-400">To external wallet</div>
        </Link>
        <Link href="/transactions" className="bg-white rounded-xl shadow p-4 text-center hover:shadow-md transition-shadow">
          <div className="text-2xl mb-1">#</div>
          <div className="text-sm font-medium">History</div>
          <div className="text-xs text-gray-400">All transactions</div>
        </Link>
      </div>
    </div>
  );
}
