'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { getCustomerId } from '@/lib/store';
import Link from 'next/link';

const CURRENCIES = ['BTC', 'ETH', 'USDC', 'USDT'];

export default function SendPage() {
  const [currency, setCurrency] = useState('ETH');
  const [recipientId, setRecipientId] = useState('');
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

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await api.transfer(customerId!, recipientId.trim(), currency, amount);
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-2">Send Crypto</h1>
      <p className="text-gray-500 mb-6 text-sm">
        Instant, free transfer to another bank customer (off-chain).
      </p>

      <form onSubmit={handleSend} className="bg-white rounded-xl shadow p-6 space-y-4">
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

        {/* Recipient */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Recipient Customer ID</label>
          <input
            type="text"
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            placeholder="Paste the recipient's internal ID"
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
          <p className="text-xs text-gray-400 mt-1">Get this from the Admin page or recipient&apos;s dashboard.</p>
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

        <button
          type="submit"
          disabled={loading || !recipientId.trim() || !amount}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Sending...' : `Send ${amount || '0'} ${currency}`}
        </button>

        <div className="text-center text-xs text-gray-400">
          Off-chain transfer: instant settlement, zero fees
        </div>
      </form>

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>
      )}

      {result && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-800 rounded-xl p-4 text-sm">
          <div className="font-medium mb-1">Transfer Complete!</div>
          <div>Reference: <code className="text-xs">{(result as any).reference}</code></div>
        </div>
      )}
    </div>
  );
}
