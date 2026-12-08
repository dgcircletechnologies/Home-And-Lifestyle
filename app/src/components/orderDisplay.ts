import type { Order } from '../types';

export function formatIst(value: string, withTime = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short',
    year: 'numeric', ...(withTime ? { hour: 'numeric', minute: '2-digit', hour12: true } : {}) }).format(date)
    + (withTime ? ' IST' : '');
}

export function canRetryPayment(order: Pick<Order, 'status' | 'paymentStatus'>) {
  return order.status === 'PENDING_PAYMENT' && ['FAILED', 'PENDING'].includes(order.paymentStatus);
}

export function addressSnapshot(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const field = (key: string) => typeof row[key] === 'string' ? row[key] as string : '';
  const lines = [field('line1'), field('line2'),
    [field('city'), field('state'), field('pinCode')].filter(Boolean).join(', ')].filter(Boolean);
  return { name: field('recipient') || field('fullName'), phone: field('phone'), lines };
}
