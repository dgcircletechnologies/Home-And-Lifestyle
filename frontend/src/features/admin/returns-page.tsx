'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { rupees } from '../store/catalog';
import { adminReturnsService, REASON_LABELS, type AdminReturnList } from './returns';
import { AdminPageHeader, StatusLabel } from './ui';

const TABS: { label: string; value: string }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Requested', value: 'REQUESTED' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Pickup Scheduled', value: 'PICKUP_SCHEDULED' },
  { label: 'Item Received', value: 'ITEM_RECEIVED' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Rejected', value: 'REJECTED' },
];

export function ReturnsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get('status') ?? 'ALL';
  const search = params.get('search') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [data, setData] = useState<AdminReturnList>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value && !(key === 'status' && value === 'ALL')) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setLoading(true);
    router.replace(`/admin/returns?${next}`);
  };

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ page: String(page), pageSize: '20', status: status || 'ALL' });
    if (search) query.set('search', search);
    adminReturnsService
      .list(query)
      .then(v => {
        if (active) {
          setData(v);
          setError('');
          setLoading(false);
        }
      })
      .catch(e => {
        if (active) {
          setError(e instanceof ApiError ? e.message : 'Unable to load returns.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [status, search, page, retry]);

  return (
    <section className="min-w-0">
      <AdminPageHeader
        eyebrow="Sales / Post-delivery"
        title="Returns"
        description="Review customer return requests, schedule pickups, inspect received items, and close refunds or replacements."
      />

      <nav aria-label="Return queues" className="mt-6 flex flex-wrap gap-2">
        {TABS.map(tab => {
          const active = status === tab.value;
          const count = data?.counts?.[tab.value] ?? 0;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => update('status', tab.value)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-10 rounded-full border px-4 text-xs font-bold ${
                active
                  ? 'border-[var(--hl-primary)] bg-[var(--hl-primary)] text-white'
                  : 'border-[var(--hl-border)] bg-white hover:bg-[var(--hl-page)]'
              }`}
            >
              {tab.label} <span className="ml-1 opacity-70 tabular-nums">{count}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-4 rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-4">
        <label className="grid gap-1 text-xs font-bold sm:max-w-md">
          Search returns
          <input
            type="search"
            value={search}
            onChange={e => update('search', e.target.value)}
            placeholder="Return #, order #, or customer name/email"
            className="border px-3 py-2 text-sm font-normal"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-[var(--hl-error)]">
          {error}{' '}
          <button type="button" onClick={() => setRetry(v => v + 1)} className="underline">
            Retry
          </button>
        </p>
      )}

      <div className="mt-5 hidden overflow-x-auto rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="px-4 py-4">Return #</th>
              <th className="px-3">Order #</th>
              <th className="px-3">Customer</th>
              <th className="px-3">Items</th>
              <th className="px-3">Reason</th>
              <th className="px-3">Resolution</th>
              <th className="px-3 text-right">Refund</th>
              <th className="px-3">Status</th>
              <th className="px-3">Requested</th>
              <th className="px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map(row => (
              <tr key={row.id} className="border-t border-[var(--hl-border)]">
                <td className="px-4 py-4 font-bold text-[var(--hl-primary)] whitespace-nowrap tabular-nums">
                  <Link href={`/admin/returns/${row.id}`}>{row.returnNumber}</Link>
                </td>
                <td className="px-3 whitespace-nowrap tabular-nums">
                  <Link href={`/admin/orders/${row.orderId}`} className="underline-offset-2 hover:underline">
                    {row.orderNumber}
                  </Link>
                </td>
                <td className="px-3">
                  <span className="block font-medium">{row.customerName}</span>
                  <span className="block text-xs text-[var(--hl-muted)]">{row.customerEmail}</span>
                </td>
                <td className="px-3 max-w-[12rem] truncate" title={row.itemSummary}>
                  {row.itemSummary}
                </td>
                <td className="px-3 text-xs">{REASON_LABELS[row.reason]}</td>
                <td className="px-3 text-xs font-semibold">
                  {row.preferredResolution === 'REFUND' ? 'Refund' : 'Replacement'}
                </td>
                <td className="px-3 text-right font-bold whitespace-nowrap tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
                  {rupees(row.refundAmountPaise)}
                </td>
                <td className="px-3 whitespace-nowrap">
                  <StatusLabel status={row.status} />
                </td>
                <td className="px-3 whitespace-nowrap text-[var(--hl-muted)] tabular-nums">
                  {new Date(row.createdAt).toLocaleDateString('en-IN')}
                </td>
                <td className="px-4 text-right whitespace-nowrap">
                  <Link
                    href={`/admin/returns/${row.id}`}
                    className="inline-flex min-h-9 items-center rounded-lg border border-[var(--hl-border)] px-3 text-xs font-semibold text-[var(--hl-primary)] hover:bg-[var(--hl-page)]"
                  >
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
            {!loading && !data?.items.length && (
              <tr>
                <td colSpan={10} className="p-10 text-center text-[var(--hl-muted)]">
                  No return requests match these filters.
                </td>
              </tr>
            )}
            {loading && !data && (
              <tr>
                <td colSpan={10} className="p-10 text-center text-[var(--hl-muted)]">
                  Loading return requests…
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-3 md:hidden">
        {data?.items.map(row => (
          <Link
            key={row.id}
            href={`/admin/returns/${row.id}`}
            className="admin-list-row rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-[var(--hl-primary)] tabular-nums">{row.returnNumber}</strong>
              <strong className="tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
                {rupees(row.refundAmountPaise)}
              </strong>
            </div>
            <p className="mt-1 text-xs text-[var(--hl-muted)]">
              Order {row.orderNumber} · {row.customerName}
            </p>
            <p className="mt-1 truncate text-sm">{row.itemSummary}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <StatusLabel status={row.status} />
              <span className="text-xs font-semibold text-[var(--hl-primary)]">Manage →</span>
            </div>
          </Link>
        ))}
        {!loading && !data?.items.length && (
          <p className="rounded-xl bg-white p-8 text-center text-sm text-[var(--hl-muted)]">
            No return requests match these filters.
          </p>
        )}
      </div>

      {data && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-[var(--hl-muted)]">
            {data.total} returns · Page {data.page}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => update('page', String(page - 1))}
              className="min-h-10 rounded-xl border px-4 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page * data.pageSize >= data.total}
              onClick={() => update('page', String(page + 1))}
              className="min-h-10 rounded-xl border px-4 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
