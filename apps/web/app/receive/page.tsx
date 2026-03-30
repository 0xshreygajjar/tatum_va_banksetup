'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { getCustomerId } from '@/lib/store';
import Link from 'next/link';

const CURRENCIES = ['BTC', 'ETH', 'USDC', 'USDT'];

export default function ReceivePage() {
  const [selected, setSelected] = useState('BTC');
  const [address, setAddress] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const customerId = getCustomerId();

  useEffect(() => {
    if (!customerId) return;
    setLoading(true);
    setCopied(false);
    api.getDepositAddress(customerId, selected)
      .then(setAddress)
      .catch(() => setAddress(null))
      .finally(() => setLoading(false));
  }, [customerId, selected]);

  if (!customerId) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">No customer loaded.</p>
        <Link href="/onboard" className="text-blue-600 hover:underline">Onboard a customer first</Link>
      </div>
    );
  }

  function copyAddress() {
    if (address?.address) {
      navigator.clipboard.writeText(address.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-2">Receive Crypto</h1>
      <p className="text-gray-500 mb-6 text-sm">Share your deposit address to receive crypto from external wallets.</p>

      <div className="bg-white rounded-xl shadow p-6">
        {/* Currency Selector */}
        <div className="flex gap-2 mb-6">
          {CURRENCIES.map((c) => (
            <button
              key={c}
              onClick={() => setSelected(c)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                selected === c ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-400 animate-pulse">Loading address...</div>
        ) : address ? (
          <div>
            {/* Address Display */}
            <div className="bg-gray-50 rounded-xl p-6 text-center mb-4">
              <div className="text-xs text-gray-500 mb-3">Your {selected} Deposit Address</div>
              <code className="text-sm text-gray-800 break-all select-all leading-relaxed">
                {address.address}
              </code>
            </div>

            <button
              onClick={copyAddress}
              className="w-full bg-gray-900 text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors"
            >
              {copied ? 'Copied!' : 'Copy Address'}
            </button>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg text-xs text-blue-700">
              <strong>Note:</strong> {address.note}
              {(selected === 'USDC' || selected === 'USDT') && (
                <span className="block mt-1">
                  This is the same Ethereum address as your ETH wallet. Tatum identifies the token by its smart contract.
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">No address found</div>
        )}
      </div>
    </div>
  );
}
