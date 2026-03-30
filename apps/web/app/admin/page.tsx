'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { setCustomerId, setBankCustomerId } from '@/lib/store';
import { useRouter } from 'next/navigation';
import StatusBadge from '@/components/StatusBadge';

export default function AdminPage() {
  const router = useRouter();
  const [state, setState] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function refresh() {
    setLoading(true);
    api.getAdminState()
      .then(setState)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { refresh(); }, []);

  function switchToCustomer(customer: any) {
    setCustomerId(customer.id);
    setBankCustomerId(customer.bankCustomerId);
    router.push('/dashboard');
  }

  if (loading) return <div className="text-gray-400 animate-pulse">Loading system state...</div>;
  if (error) return <div className="bg-red-50 text-red-700 rounded-xl p-4 text-sm">{error}</div>;

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <button
          onClick={refresh}
          className="text-sm bg-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Customers */}
      <div className="bg-white rounded-xl shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Customers ({state?.customers?.length || 0})</h2>
        </div>
        {state?.customers?.length === 0 ? (
          <div className="px-6 py-6 text-center text-gray-400 text-sm">No customers yet</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {state?.customers?.map((c: any) => (
              <div key={c.id} className="px-6 py-3 flex items-center justify-between">
                <div>
                  <span className="font-medium text-sm">{c.bankCustomerId}</span>
                  <span className="text-xs text-gray-400 ml-3 font-mono">{c.id}</span>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={c.kycStatus} />
                  <button
                    onClick={() => switchToCustomer(c)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Switch to
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Virtual Accounts */}
      <div className="bg-white rounded-xl shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Virtual Accounts ({state?.virtualAccounts?.length || 0})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-100">
                <th className="px-6 py-2">Currency</th>
                <th className="px-6 py-2">Chain</th>
                <th className="px-6 py-2">Tatum VA ID</th>
                <th className="px-6 py-2">Balance</th>
                <th className="px-6 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {state?.virtualAccounts?.map((va: any) => (
                <tr key={va.id}>
                  <td className="px-6 py-2 font-medium">{va.currency}</td>
                  <td className="px-6 py-2 text-gray-500">{va.chain}</td>
                  <td className="px-6 py-2 font-mono text-xs text-gray-400">{va.tatumAccountId}</td>
                  <td className="px-6 py-2 font-mono">{va.balance.accountBalance}</td>
                  <td className="px-6 py-2"><StatusBadge status={va.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deposit Addresses */}
      <div className="bg-white rounded-xl shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Deposit Addresses ({state?.depositAddresses?.length || 0})</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {state?.depositAddresses?.map((addr: any, i: number) => (
            <div key={i} className="px-6 py-3 flex items-center justify-between">
              <div>
                <span className="font-medium text-sm">{addr.currency}</span>
                <span className="text-xs text-gray-400 ml-2">{addr.chain}</span>
              </div>
              <code className="text-xs text-gray-500 font-mono">{addr.address}</code>
            </div>
          ))}
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white rounded-xl shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">All Transactions ({state?.transactions?.length || 0})</h2>
        </div>
        {state?.transactions?.length === 0 ? (
          <div className="px-6 py-6 text-center text-gray-400 text-sm">No transactions</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {state?.transactions?.map((tx: any) => (
              <div key={tx.id} className="px-6 py-3 flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium">{tx.type}</span>
                  <span className="text-gray-400 text-xs ml-2">{tx.currency}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono">{tx.amount}</span>
                  <StatusBadge status={tx.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Master Wallets */}
      <div className="bg-white rounded-xl shadow mb-6">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Master Wallets ({state?.masterWallets?.length || 0})</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {state?.masterWallets?.map((w: any, i: number) => (
            <div key={i} className="px-6 py-3 flex items-center justify-between">
              <span className="font-medium text-sm">{w.chain}</span>
              <code className="text-xs text-gray-400 font-mono">{w.xpub}</code>
            </div>
          ))}
        </div>
      </div>

      {/* Webhook Events */}
      <div className="bg-white rounded-xl shadow">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Webhook Events ({state?.webhookEvents?.length || 0})</h2>
        </div>
        {state?.webhookEvents?.length === 0 ? (
          <div className="px-6 py-6 text-center text-gray-400 text-sm">
            No webhooks received yet. Send testnet crypto to a deposit address to trigger one.
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {state?.webhookEvents?.map((ev: any) => (
              <div key={ev.id} className="px-6 py-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">{ev.type}</span>
                  <span className="text-xs text-gray-400">{new Date(ev.receivedAt).toLocaleString()}</span>
                </div>
                <pre className="text-xs text-gray-500 bg-gray-50 rounded p-2 overflow-x-auto">
                  {JSON.stringify(ev.payload, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
