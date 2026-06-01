import type { Account } from './db';
import { apiUrl } from './apiClient';

export async function isAccountServerAvailable(): Promise<boolean> {
  try {
    const res = await fetch(apiUrl('/health'), { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchAccountsFromServer(): Promise<Account[] | null> {
  try {
    const res = await fetch(apiUrl('/accounts'));
    if (!res.ok) return null;
    return (await res.json()) as Account[];
  } catch {
    return null;
  }
}

export async function pushAccountToServer(
  account: Account,
  method: 'POST' | 'PUT' = 'POST',
): Promise<{ ok: true; account: Account } | { ok: false; error: string }> {
  try {
    const url =
      method === 'PUT' ? apiUrl(`/accounts/${account.id}`) : apiUrl('/accounts');
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(account),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return {
        ok: false,
        error: body.error || 'Failed to sync account to server.',
      };
    }

    const saved = method === 'POST' ? await res.json() : account;
    return { ok: true, account: saved as Account };
  } catch {
    return {
      ok: false,
      error: 'Cannot reach server. Run: npm run dev:all',
    };
  }
}

export async function deleteAccountFromServer(id: string): Promise<boolean> {
  try {
    const res = await fetch(apiUrl(`/accounts/${id}`), { method: 'DELETE' });
    return res.ok || res.status === 204;
  } catch {
    return false;
  }
}
