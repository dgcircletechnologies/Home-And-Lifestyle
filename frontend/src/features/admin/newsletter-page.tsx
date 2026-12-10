'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { ApiError } from '../../lib/api';
import { adminNewsletterService, type NewsletterSubscriberRow } from './newsletter';
import { AdminEmpty, AdminPageHeader, StatusLabel } from './ui';

function formatDate(value: string | null): string {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return value;
  }
}

function csvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function NewsletterAdminPage() {
  const [items, setItems] = useState<NewsletterSubscriberRow[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, unsubscribed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'unsubscribed'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'web' | 'app'>('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminNewsletterService.list();
      setItems(data.items);
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load newsletter subscribers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminNewsletterService
      .list()
      .then((data) => {
        if (!active) return;
        setItems(data.items);
        setStats(data.stats);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : 'Unable to load newsletter subscribers.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === 'active' && !item.isSubscribed) return false;
      if (statusFilter === 'unsubscribed' && item.isSubscribed) return false;
      if (sourceFilter !== 'all' && item.source.toLowerCase() !== sourceFilter) return false;
      if (q && !item.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, sourceFilter, statusFilter]);

  function exportCsv() {
    const header = ['Email', 'Source', 'Status', 'Subscribed At', 'Unsubscribed At'];
    const rows = filtered.map((row) => [
      csvCell(row.email),
      csvCell(row.source),
      csvCell(row.isSubscribed ? 'Active' : 'Unsubscribed'),
      csvCell(row.subscribedAt),
      csvCell(row.unsubscribedAt ?? ''),
    ]);
    const csv = [header.map(csvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="min-w-0">
      <AdminPageHeader
        eyebrow="Marketing / Audience"
        title="Newsletter Subscribers"
        description="View subscribers from web and mobile, track opt-out status, and export your mailing list."
        action={
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={exportCsv}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--hl-primary)] px-5 text-sm font-bold text-white disabled:opacity-50"
          >
            <Download size={16} /> Export CSV
          </button>
        }
      />

      {/* Summary KPIs */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--hl-muted)]">Total Subscribers</p>
          <p className="admin-metric mt-2 text-3xl font-bold text-[var(--hl-ink)]">{stats.total}</p>
        </div>
        <div className="rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--hl-muted)]">Active Subscribers</p>
          <p className="admin-metric mt-2 text-3xl font-bold text-[var(--hl-primary)]">{stats.active}</p>
        </div>
        <div className="rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--hl-muted)]">Unsubscribed</p>
          <p className="admin-metric mt-2 text-3xl font-bold text-[var(--hl-muted)]">{stats.unsubscribed}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 grid gap-3 rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-4 sm:grid-cols-[minmax(0,1fr)_12rem_10rem]">
        <label className="relative flex items-center">
          <Search size={16} className="pointer-events-none absolute left-3 text-[var(--hl-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscriber email…"
            className="min-h-10 w-full rounded-xl border border-[var(--hl-border)] bg-white pl-9 pr-3 text-sm"
          />
        </label>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'unsubscribed')}
          className="min-h-10 rounded-xl border border-[var(--hl-border)] bg-white px-3 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        <select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as 'all' | 'web' | 'app')}
          className="min-h-10 rounded-xl border border-[var(--hl-border)] bg-white px-3 text-sm"
        >
          <option value="all">All sources</option>
          <option value="web">Web</option>
          <option value="app">Mobile App</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-[#dfb3aa] bg-[#fff5f2] px-4 py-3 text-sm text-[var(--hl-error)]">
          {error}{' '}
          <button type="button" onClick={() => void load()} className="underline">
            Retry
          </button>
        </p>
      )}

      <div className="mt-5">
        {loading ? (
          <div className="rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-8 text-sm text-[var(--hl-muted)]">
            Loading subscribers…
          </div>
        ) : filtered.length === 0 ? (
          <AdminEmpty
            title="No subscribers match"
            detail={
              items.length === 0
                ? 'Subscribers who sign up from the homepage or mobile app will appear here.'
                : 'Try clearing your search or status filter.'
            }
          />
        ) : (
          <div className="overflow-hidden rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--hl-border)] bg-[var(--hl-page)]/60 text-xs font-bold uppercase tracking-wider text-[var(--hl-muted)]">
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Subscribed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hl-border)]">
                  {filtered.map((row) => (
                    <tr key={row.id} className="hover:bg-[var(--hl-page)]/35">
                      <td className="px-4 py-3.5 font-medium text-[var(--hl-ink)]">{row.email}</td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-full border border-[var(--hl-border)] bg-[var(--hl-page)] px-2.5 py-0.5 text-xs font-semibold uppercase text-[var(--hl-ink)]">
                          {row.source}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusLabel status={row.isSubscribed ? 'ACTIVE' : 'PAUSED'} />
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[var(--hl-muted)]">
                        {formatDate(row.subscribedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
