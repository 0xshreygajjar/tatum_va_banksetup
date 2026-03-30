'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { getCustomerId } from '@/lib/store';
import Link from 'next/link';
import StatusBadge from '@/components/StatusBadge';

const CURRENCIES = ['BTC', 'ETH', 'USDC', 'USDT'];

function getApprovalTier(amount: number): string {
  if (amount < 10_000) return 'AUTO (instant signing)';
  if (amount < 100_000) return 'SINGLE APPROVAL (1 approver required)';
  if (amount < 1_000_000) return 'MULTI-SIG 2-of-3';
  return 'MULTI-SIG 3-of-5 + 24hr DELAY';
}

export default function WithdrawPage() {
  const [currency, setCurrency] = useState('BTC');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const customerId = getCustomerId();

  if (!customerId) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">No customer loaded.</p>
        <Link href="/onboard" className="text-blue-600 hover:underline">Onboard a customer first</Link>
      </div>
    );
  }

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await api.withdraw(customerId!, currency, amount, address.trim());
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const estimatedUsd = parseFloat(amount || '0') * (currency === 'BTC' ? 65000 : currency === 'ETH' ? 3200 : 1);

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-2">Withdraw Crypto</h1>
      <p className="text-gray-500 mb-6 text-sm">Send crypto to an external blockchain address.</p>

      <form onSubmit={handleWithdraw} className="bg-white rounded-xl shadow p-6 space-y-4">
        {/* Currency */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
          <div className="flex gap-2">
            {CURRENCIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currency === c ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Destination Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Destination Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={currency === 'BTC' ? 'tb1q...' : '0x...'}
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.001"
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Approval Tier Indicator */}
        {amount && parseFloat(amount) > 0 && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs">
            <div className="font-medium text-yellow-800 mb-1">Approval Tier</div>
            <div className="text-yellow-700">
              ~${estimatedUsd.toLocaleString()} USD = {getApprovalTier(estimatedUsd)}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !address.trim() || !amount}
          className="w-full bg-red-600 text-white py-3 rounded-xl font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Processing...' : `Withdraw ${amount || '0'} ${currency}`}
        </button>

        <div className="text-center text-xs text-gray-400">
          On-chain withdrawal: requires blockchain confirmation + network fees
        </div>
      </form>

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>
      )}

      {result && (
        <div className="mt-4 bg-white rounded-xl shadow p-4">
          <div className="font-medium mb-2">Withdrawal Initiated</div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <StatusBadge status={(result as any).transaction?.status || 'PENDING'} />
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">TX ID:</span>
              <code className="text-xs">{(result as any).transaction?.id?.slice(0, 12)}...</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
