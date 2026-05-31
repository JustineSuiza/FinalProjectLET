import type { Account } from './db';

/** User is considered "using" the app if active within this window. */
export const ONLINE_THRESHOLD_MS = 5 * 60 * 1000;

export type UsageStatus = 'online' | 'offline' | 'disabled';

export function getAccountUsageStatus(account: Account): UsageStatus {
  if (!account.active) return 'disabled';
  const lastActiveAt = account.lastActiveAt ?? 0;
  if (lastActiveAt > 0 && Date.now() - lastActiveAt <= ONLINE_THRESHOLD_MS) {
    return 'online';
  }
  return 'offline';
}

export function formatLastActive(lastActiveAt?: number): string {
  if (!lastActiveAt) return 'Never used';
  const diff = Date.now() - lastActiveAt;
  if (diff < 60_000) return 'Just now';
  if (diff < 60 * 60_000) {
    const mins = Math.floor(diff / 60_000);
    return `${mins} min${mins === 1 ? '' : 's'} ago`;
  }
  if (diff < 24 * 60 * 60_000) {
    const hrs = Math.floor(diff / (60 * 60_000));
    return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  }
  return new Date(lastActiveAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const usageStatusStyles: Record<
  UsageStatus,
  { dot: string; badge: string; label: string }
> = {
  online: {
    dot: 'bg-green-500',
    badge: 'bg-green-100 text-green-700',
    label: 'Active',
  },
  offline: {
    dot: 'bg-slate-300',
    badge: 'bg-slate-100 text-slate-600',
    label: 'Inactive',
  },
  disabled: {
    dot: 'bg-red-400',
    badge: 'bg-red-100 text-red-700',
    label: 'Disabled',
  },
};
