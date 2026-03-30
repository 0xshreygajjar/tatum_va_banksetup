'use client';

// Simple client-side state: stores the active customer ID across pages.
// In production this would be auth session / JWT.

const STORAGE_KEY = 'bank_crypto_customer_id';
const BANK_ID_KEY = 'bank_crypto_bank_customer_id';

export function getCustomerId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEY);
}

export function setCustomerId(id: string): void {
  if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEY, id);
}

export function getBankCustomerId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(BANK_ID_KEY);
}

export function setBankCustomerId(id: string): void {
  if (typeof window !== 'undefined') localStorage.setItem(BANK_ID_KEY, id);
}

export function clearSession(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(BANK_ID_KEY);
  }
}
