const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `API error: ${res.status}`);
  return data as T;
}

export const api = {
  onboard: (bankCustomerId: string) =>
    request('/customers/onboard', {
      method: 'POST',
      body: JSON.stringify({ bankCustomerId }),
    }),

  getPortfolio: (customerId: string) =>
    request(`/customers/${customerId}/portfolio`),

  getTransactions: (customerId: string) =>
    request(`/customers/${customerId}/transactions`),

  getDepositAddress: (customerId: string, currency: string) =>
    request(`/customers/${customerId}/deposit-address/${currency}`),

  transfer: (senderCustomerId: string, recipientCustomerId: string, currency: string, amount: string) =>
    request('/transfers', {
      method: 'POST',
      body: JSON.stringify({ senderCustomerId, recipientCustomerId, currency, amount }),
    }),

  withdraw: (customerId: string, currency: string, amount: string, destinationAddress: string) =>
    request('/withdrawals', {
      method: 'POST',
      body: JSON.stringify({ customerId, currency, amount, destinationAddress }),
    }),

  getAdminState: () => request('/admin/state'),
};
