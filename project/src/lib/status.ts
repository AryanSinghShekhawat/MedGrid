import type { Status } from '@/data/mockData';

export function daysToExpiry(expiry: string): number {
  const ms = new Date(expiry + 'T00:00:00').getTime() - new Date().setHours(0, 0, 0, 0);
  return Math.round(ms / 86_400_000);
}

export function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function rowStatus(stock: number, minThreshold: number, expiry: string): Status {
  const dte = daysToExpiry(expiry);
  if (dte < 0) return 'Expired';
  if (dte <= 60) return 'Near Expiry';
  if (stock < minThreshold) return 'Low Stock';
  return 'OK';
}

export const statusStyles: Record<Status, { badge: string; dot: string }> = {
  OK: { badge: 'bg-teal-50 text-teal-800 ring-teal-100', dot: 'bg-teal-600' },
  'Low Stock': { badge: 'bg-amber-50 text-amber-600 ring-amber-600/20', dot: 'bg-amber-600' },
  'Near Expiry': { badge: 'bg-amber-50 text-amber-600 ring-amber-600/20', dot: 'bg-amber-600' },
  Expired: { badge: 'bg-coral-50 text-coral-600 ring-coral-600/20', dot: 'bg-coral-600' },
};
