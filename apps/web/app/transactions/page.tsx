'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { getCustomerId } from '@/lib/store';
import Link from 'next/link';
import StatusBadge from '@/components/StatusBadge';

const TYPE_LABELS: Record<string, { label: string; color: string }> = {
  DEPOSIT: { label: 'Deposit', color: 'text-green-600' },
  WITHDRAWAL: { label: 'Withdrawal', color: 'text-red-600' },
  INTERNAL_SEND: { label: 'Sent', color: 'text-orange-600' },
  INTERNAL_RECEIVE: { label: 'Received', color: 'text-green-600' },
  BUY: { label: 'Buy', color: 'text-blue-600' },
};

export default function TransactionsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const customerId = getCustomerId();

  useEffect(() => {
    if (!customerId) { setLoading(false); return; }
    api.getTransactions(customerId)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [customerId]);

  if (!customerId) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">No customer loaded.</p>
        <Link href="/onboard" className="text-blue-600 hover:underline">Onboard a customer first</Link>
      </div>
    );
  }

  if (loading) return <div className="text-gray-400 animate-pulse">Loading transactions...</div>;

  const localTxs = data?.localTransactions || [];
  const tatumTxs = data?.tatumLedgerTransactions || [];

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Transaction History</h1>

      {/* Local Transactions */}
      <div className="bg-white rounded-xl shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">App Transactions ({localTxs.length})</h2>
        </div>
        {localTxs.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-400 text-sm">
            No transactions yet. Make a deposit, transfer, or withdrawal to see history.
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {localTxs.map((tx: any) => {
              const typeInfo = TYPE_LABELS[tx.type] || { label: tx.type, color: 'text-gray-600' };
              return (
                <div key={tx.id} className="px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div>
                      <div className={`font-medium text-sm ${typeInfo.color}`}>{typeInfo.label}</div>
                      <div className="text-xs text-gray-400">
                        {new Date(tx.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-mono text-sm font-medium">
                        {parseFloat(tx.amount) > 0 ? '+' : ''}{tx.amount} {tx.currency}
                      </div>
                      {tx.counterAddress && (
                        <div className="text-xs text-gray-400 font-mono">
                          {tx.counterAddress.slice(0, 8)}...{tx.counterAddress.slice(-6)}
                        </div>
                      )}
                    </div>
                    <StatusBadge status={tx.status} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tatum Ledger Transactions */}
      {tatumTxs.length > 0 && (
        <div className="bg-white rounded-xl shadow">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold">Tatum Ledger Records ({tatumTxs.length})</h2>
            <p className="text-xs text-gray-400">Raw records from Tatum&apos;s Virtual Account ledger</p>
          </div>
          <div className="divide-y divide-gray-50">
            {tatumTxs.map((tx: any, i: number) => (
              <div key={i} className="px-6 py-3 flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium">{tx.operationType}</span>
                  <span className="text-gray-400 ml-2 text-xs">{tx.localCurrency}</span>
                </div>
                <div className="text-right font-mono">
                  {tx.amount} {tx.currency}
                  {tx.marketValue && (
                    <div className="text-xs text-gray-400">${tx.marketValue.amount} USD</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
