'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { setCustomerId, setBankCustomerId } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function OnboardPage() {
  const router = useRouter();
  const [bankId, setBankId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  async function handleOnboard(e: React.FormEvent) {
    e.preventDefault();
    if (!bankId.trim()) return;

    setLoading(true);
    setError('');
    try {
      const data: any = await api.onboard(bankId.trim());
      setResult(data);
      setCustomerId(data.customer.id);
      setBankCustomerId(data.customer.bankCustomerId);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Onboard Customer</h1>
      <p className="text-gray-500 mb-6">
        Create crypto wallets (BTC, ETH, USDC, USDT) for a bank customer.
      </p>

      <form onSubmit={handleOnboard} className="bg-white rounded-xl shadow p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Bank Customer ID
        </label>
        <div className="flex gap-3">
          <input
            type="text"
            value={bankId}
            onChange={(e) => setBankId(e.target.value)}
            placeholder="e.g. ALICE_001"
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
          <button
            type="submit"
            disabled={loading || !bankId.trim()}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Creating...' : 'Onboard'}
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 text-green-800 rounded-xl p-4 text-sm">
            Customer onboarded successfully!
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold mb-3">Customer Details</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-gray-500">Internal ID:</span>
              <span className="font-mono text-xs">{result.customer.id}</span>
              <span className="text-gray-500">Bank ID:</span>
              <span>{result.customer.bankCustomerId}</span>
              <span className="text-gray-500">KYC Status:</span>
              <span className="text-green-600 font-medium">{result.customer.kycStatus}</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold mb-3">Virtual Accounts</h2>
            <div className="space-y-2">
              {result.accounts.map((acc: any) => (
                <div key={acc.currency} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <span className="font-medium">{acc.currency}</span>
                    <span className="text-gray-400 text-xs ml-2">{acc.chain}</span>
                  </div>
                  <span className="text-gray-500 text-sm">{acc.balance.accountBalance} {acc.currency}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold mb-3">Deposit Addresses</h2>
            <div className="space-y-3">
              {result.depositAddresses.map((addr: any) => (
                <div key={addr.currency} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{addr.currency}</span>
                    <span className="text-xs text-gray-400">{addr.chain}</span>
                  </div>
                  <code className="text-xs text-gray-600 break-all">{addr.address}</code>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => router.push('/dashboard')}
            className="w-full bg-gray-900 text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      )}
    </div>
  );
}
