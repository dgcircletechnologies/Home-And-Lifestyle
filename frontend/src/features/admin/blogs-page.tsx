'use client';

import Link from 'next/link';
import { ExternalLink, Mail, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { adminBlogService, type BlogPostCard, type BlogPostStatus } from './blogs';
import { AdminEmpty, AdminPageHeader, StatusLabel } from './ui';

function formatDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function BlogsPage() {
  const [status, setStatus] = useState<'all' | BlogPostStatus>('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<BlogPostCard[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  async function notifySubscribers(post: BlogPostCard) {
    const alreadySent = Boolean(post.newsletterNotifiedAt);
    const promptMsg = alreadySent
      ? `This story was already sent on ${formatDate(post.newsletterNotifiedAt ?? null)} (${post.newsletterNotifiedCount ?? 0} subscribers). Send again?`
      : `Send "${post.title}" to all active newsletter subscribers?`;
    if (!window.confirm(promptMsg)) return;
    setBusyId(post.id);
    setError('');
    try {
      const res = await adminBlogService.notifySubscribers(post.id, alreadySent);
      setToast(`Sent "${post.title}" to ${res.sentCount} of ${res.targetedCount} active subscribers.`);
      window.setTimeout(() => setToast(''), 5000);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to notify newsletter subscribers.');
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const params = new URLSearchParams({ page: String(page), pageSize: '20', status });
        if (search) params.set('search', search);
        const res = await adminBlogService.list(params, signal);
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setError('');
      } catch (err) {
        if (err instanceof ApiError && err.status === 0) return;
        setError(err instanceof Error ? err.message : 'Unable to load blog posts.');
      } finally {
        setLoading(false);
      }
    },
    [page, search, status],
  );

  useEffect(() => {
    const ctrl = new AbortController();
    const params = new URLSearchParams({ page: String(page), pageSize: '20', status });
    if (search) params.set('search', search);
    adminBlogService
      .list(params, ctrl.signal)
      .then(res => {
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setError('');
      })
      .catch(err => {
        if (err instanceof ApiError && err.status === 0) return;
        setError(err instanceof Error ? err.message : 'Unable to load blog posts.');
      })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [page, search, status]);

  async function toggleStatus(post: BlogPostCard) {
    setBusyId(post.id);
    setError('');
    try {
      const next: BlogPostStatus = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
      await adminBlogService.update(post.id, { status: next });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update post status.');
    } finally {
      setBusyId(null);
    }
  }

  async function removePost(id: string) {
    setBusyId(id);
    setError('');
    try {
      await adminBlogService.remove(id);
      setConfirmDeleteId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete blog post.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="min-w-0">
      <AdminPageHeader
        eyebrow="Editorial / Journal"
        title="Blog Posts"
        description="Write styling guides, care notes, and seasonal stories for the storefront journal."
        action={
          <Link
            href="/admin/blogs/new"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--hl-primary)] px-5 text-sm font-bold text-white no-underline hover:bg-[var(--hl-primary-hover)]"
          >
            <Plus size={18} /> New Blog Post
          </Link>
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Blog status filter" className="flex flex-wrap gap-2">
          {(
            [
              ['all', 'All'],
              ['PUBLISHED', 'Published'],
              ['DRAFT', 'Draft'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setStatus(value);
                setPage(1);
              }}
              aria-pressed={status === value}
              className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${
                status === value
                  ? 'border-[var(--hl-primary)] bg-[var(--hl-primary)] text-white'
                  : 'border-[var(--hl-border)] bg-white text-[var(--hl-ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Search blog posts</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--hl-muted)]"
          />
          <input
            type="search"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search title, slug, or topic…"
            className="min-h-10 w-full rounded-xl border border-[var(--hl-border)] bg-white pl-10 pr-3 text-sm"
          />
        </label>
      </div>

      {toast && (
        <p role="status" className="mt-4 rounded-xl border border-[#b8dfc4] bg-[#eaf5ee] px-4 py-3 text-sm font-semibold text-[#28613a]">
          {toast}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-[#dfb3aa] bg-[#fff5f2] px-4 py-3 text-sm text-[var(--hl-error)]">
          {error}
        </p>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-[var(--hl-surface)] p-8 text-sm text-[var(--hl-muted)]">
            Loading blog posts…
          </div>
        ) : items.length === 0 ? (
          <AdminEmpty
            title="No blog posts found"
            detail={
              search || status !== 'all'
                ? 'Try clearing your search or switching the status filter.'
                : 'Create your first journal article to share with shoppers.'
            }
          />
        ) : (
          <div className="overflow-hidden rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-[var(--hl-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--hl-border)] bg-[var(--hl-page)]/60 text-xs font-bold uppercase tracking-wider text-[var(--hl-muted)]">
                    <th className="px-4 py-3">Article</th>
                    <th className="px-4 py-3">Topic</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Read Time</th>
                    <th className="px-4 py-3">Published</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hl-border)]">
                  {items.map(post => (
                    <tr key={post.id} className="hover:bg-[var(--hl-page)]/35">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="size-12 shrink-0 overflow-hidden rounded-lg border border-[var(--hl-border)] bg-[var(--hl-page)]">
                            {post.coverImageUrl ? (
                              <img
                                src={post.coverImageUrl}
                                alt=""
                                className="size-full object-cover"
                              />
                            ) : (
                              <div className="grid size-full place-items-center text-[10px] font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
                                Journal
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/blogs/${post.id}`}
                              className="block truncate font-semibold text-[var(--hl-ink)] no-underline hover:text-[var(--hl-primary)]"
                            >
                              {post.title}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-[var(--hl-muted)]">
                              /blog/{post.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[var(--hl-muted)]">
                        {post.category || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusLabel status={post.status} />
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[var(--hl-muted)]">
                        {post.readTimeMinutes} min
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[var(--hl-muted)]">
                        {formatDate(post.publishedAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyId === post.id}
                            onClick={() => void toggleStatus(post)}
                            className="min-h-8 rounded-lg border border-[var(--hl-border)] bg-white px-2.5 text-xs font-semibold text-[var(--hl-ink)] hover:bg-[var(--hl-page)] disabled:opacity-50"
                          >
                            {post.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                          </button>
                          {post.status === 'PUBLISHED' && (
                            <>
                              <button
                                type="button"
                                disabled={busyId === post.id}
                                onClick={() => void notifySubscribers(post)}
                                title={
                                  post.newsletterNotifiedAt
                                    ? `Notified on ${formatDate(post.newsletterNotifiedAt)}`
                                    : 'Notify newsletter subscribers'
                                }
                                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[var(--hl-border)] bg-white px-2.5 text-xs font-semibold text-[var(--hl-primary)] hover:bg-[var(--hl-page)] disabled:opacity-50"
                              >
                                <Mail size={13} />
                                {post.newsletterNotifiedAt ? 'Notified' : 'Notify Subscribers'}
                              </button>
                              <Link
                                href={`/blog/${post.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`View live: ${post.title}`}
                                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[var(--hl-border)] bg-white px-2.5 text-xs font-semibold text-[var(--hl-primary)] no-underline hover:bg-[var(--hl-page)]"
                              >
                                <ExternalLink size={13} /> Live
                              </Link>
                            </>
                          )}
                          <Link
                            href={`/admin/blogs/${post.id}`}
                            aria-label={`Edit ${post.title}`}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[var(--hl-border)] bg-white px-2.5 text-xs font-semibold text-[var(--hl-ink)] no-underline hover:bg-[var(--hl-page)]"
                          >
                            <Pencil size={13} /> Edit
                          </Link>
                          {confirmDeleteId === post.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={busyId === post.id}
                                onClick={() => void removePost(post.id)}
                                className="min-h-8 rounded-lg bg-[var(--hl-error)] px-2.5 text-xs font-bold text-white disabled:opacity-50"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-8 rounded-lg border border-[var(--hl-border)] bg-white px-2 text-xs font-semibold"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Delete ${post.title}`}
                              onClick={() => setConfirmDeleteId(post.id)}
                              className="inline-flex min-h-8 items-center rounded-lg border border-[var(--hl-border)] bg-white px-2 text-xs text-[var(--hl-error)] hover:bg-[#fff5f2]"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[var(--hl-border)] px-4 py-3 text-xs text-[var(--hl-muted)]">
                <span className="tabular-nums">
                  Page {page} of {totalPages} · {total} posts
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    className="min-h-8 rounded-lg border border-[var(--hl-border)] bg-white px-3 font-semibold text-[var(--hl-ink)] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    className="min-h-8 rounded-lg border border-[var(--hl-border)] bg-white px-3 font-semibold text-[var(--hl-ink)] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
