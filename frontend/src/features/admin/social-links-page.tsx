'use client';
import { useBodyScrollLock } from '../../lib/scroll-lock';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { ApiError } from '../../lib/api';
import {
  SOCIAL_PLATFORMS,
  platformLabel,
  socialLinksAdminService,
  type SocialLinkItem,
  type SocialPlatform,
} from './social-links';
import { AdminEmpty, AdminPageHeader, StatusLabel } from './ui';
import { SocialPlatformIcon } from '../../components/social-icons';

const panel = 'rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-5 sm:p-7';
const field = 'mt-1.5 w-full rounded-xl border border-[var(--hl-border)] bg-white px-4 py-2.5 text-sm focus:border-[var(--hl-primary)] focus:outline-none';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function SocialLinksPage() {
  const [items, setItems] = useState<SocialLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Modal state for Add / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SocialLinkItem | null>(null);
  const [platform, setPlatform] = useState<SocialPlatform>('instagram');
  const [url, setUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete confirmation state
  const [confirmDelete, setConfirmDelete] = useState<SocialLinkItem | null>(null);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const data = await socialLinksAdminService.list();
      setItems(data);
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unable to load social links.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let live = true;
    socialLinksAdminService
      .list()
      .then((data) => {
        if (live) {
          setItems(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (live) {
          setLoadError(err instanceof ApiError ? err.message : 'Unable to load social links.');
          setLoading(false);
        }
      });
    return () => {
      live = false;
    };
  }, []);

  useBodyScrollLock(modalOpen || confirmDelete !== null);

  const openCreate = () => {
    setEditing(null);
    setPlatform('instagram');
    setUrl('');
    setSortOrder(String(items.length));
    setIsActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item: SocialLinkItem) => {
    setEditing(item);
    setPlatform(item.platform);
    setUrl(item.url);
    setSortOrder(String(item.sortOrder));
    setIsActive(item.isActive);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedUrl = url.trim();
    if (!isValidHttpUrl(trimmedUrl)) {
      setFormError('Enter a valid URL starting with https:// or http://.');
      return;
    }
    const parsedOrder = Number(sortOrder);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0 || parsedOrder > 9999) {
      setFormError('Sort order must be a whole number between 0 and 9999.');
      return;
    }

    setSaving(true);
    setFormError('');
    setActionError('');
    try {
      if (editing) {
        await socialLinksAdminService.update(editing.id, {
          platform,
          url: trimmedUrl,
          sortOrder: parsedOrder,
          isActive,
        });
      } else {
        await socialLinksAdminService.create({
          platform,
          url: trimmedUrl,
          sortOrder: parsedOrder,
          isActive,
        });
      }
      setModalOpen(false);
      await load();
      window.dispatchEvent(new Event('store:social-links-updated'));
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldMessages = Object.values(err.fields).flat();
        setFormError(fieldMessages[0] ?? err.message);
      } else {
        setFormError('Unable to save social link. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: SocialLinkItem) => {
    setBusyId(item.id);
    setActionError('');
    try {
      await socialLinksAdminService.update(item.id, { isActive: !item.isActive });
      await load();
      window.dispatchEvent(new Event('store:social-links-updated'));
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    setActionError('');
    try {
      await socialLinksAdminService.remove(confirmDelete.id);
      setConfirmDelete(null);
      await load();
      window.dispatchEvent(new Event('store:social-links-updated'));
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to delete social link.');
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="min-w-0 pb-12">
      <AdminPageHeader
        eyebrow="Store operations / Social media"
        title="Social Links"
        description="Manage the social media links displayed in the storefront navbar and mobile app header. Only active links are shown to customers."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--hl-primary)] px-4 text-sm font-bold text-white transition-opacity hover:opacity-95"
          >
            <Plus size={16} aria-hidden="true" />
            Add Social Link
          </button>
        }
      />

      {actionError && (
        <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[var(--hl-error)]">
          {actionError}
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <div className={panel} role="status">
            Loading social links…
          </div>
        ) : loadError ? (
          <div className={panel} role="alert">
            <p className="text-sm text-[var(--hl-error)]">{loadError}</p>
            <button type="button" onClick={() => void load()} className="mt-3 text-sm font-semibold underline">
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <AdminEmpty
            title="No social links configured"
            detail="Add your brand's social profiles to display them in the storefront navbar and mobile app."
          />
        ) : (
          <div className="overflow-hidden rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--hl-border)] bg-[var(--hl-page)] text-xs font-bold uppercase tracking-wider text-[var(--hl-muted)]">
                    <th className="px-5 py-3.5">Platform</th>
                    <th className="px-5 py-3.5">URL</th>
                    <th className="px-5 py-3.5">Order</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hl-border)]">
                  {items.map((item) => {
                    const isBusy = busyId === item.id;
                    return (
                      <tr key={item.id} className="hover:bg-[var(--hl-page)]/50">
                        <td className="px-5 py-4 font-semibold text-[var(--hl-ink)]">
                          <div className="flex items-center gap-2.5">
                            <span className="grid size-8 place-items-center rounded-lg bg-[var(--hl-page)] text-[var(--hl-ink)]">
                              <SocialPlatformIcon platform={item.platform} size={17} />
                            </span>
                            <span>{platformLabel(item.platform)}</span>
                          </div>
                        </td>
                        <td className="max-w-xs px-5 py-4">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center gap-1.5 truncate text-[var(--hl-muted)] hover:text-[var(--hl-ink)] hover:underline"
                          >
                            <span className="truncate">{item.url}</span>
                            <ExternalLink size={13} className="shrink-0" aria-hidden="true" />
                          </a>
                        </td>
                        <td className="px-5 py-4 tabular-nums text-[var(--hl-muted)]">{item.sortOrder}</td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleActive(item)}
                            title={item.isActive ? 'Click to hide from storefront' : 'Click to make active'}
                            className="inline-flex items-center gap-1.5 rounded-full focus-visible:outline-2 focus-visible:outline-[var(--hl-primary)] disabled:opacity-50"
                          >
                            <StatusLabel status={item.isActive ? 'ACTIVE' : 'HIDDEN'} label={item.isActive ? 'Active' : 'Hidden'} />
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openEdit(item)}
                              aria-label={`Edit ${platformLabel(item.platform)}`}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--hl-border)] px-3 text-xs font-semibold text-[var(--hl-ink)] hover:bg-[var(--hl-page)] disabled:opacity-50"
                            >
                              <Pencil size={13} aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDelete(item)}
                              aria-label={`Delete ${platformLabel(item.platform)}`}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-semibold text-[var(--hl-error)] hover:bg-red-50 disabled:opacity-50"
                            >
                              <Trash2 size={13} aria-hidden="true" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          role="presentation"
          className="fixed inset-0 z-[100] grid place-items-center bg-[#19151f]/40 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="social-modal-title"
            className="w-full max-w-md rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-6 shadow-[var(--hl-shadow-lg)]"
          >
            <h2 id="social-modal-title" className="text-xl font-bold">
              {editing ? 'Edit Social Link' : 'Add Social Link'}
            </h2>
            <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
              <label className="text-sm font-bold">
                Platform
                <select
                  className={field}
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
                >
                  {SOCIAL_PLATFORMS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-bold">
                Profile URL
                <input
                  type="url"
                  required
                  maxLength={500}
                  className={field}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://instagram.com/yourbrand"
                />
              </label>

              <label className="text-sm font-bold">
                Sort Order
                <input
                  type="number"
                  min={0}
                  max={9999}
                  step={1}
                  className={field}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </label>

              <label className="flex items-center gap-3 rounded-xl border border-[var(--hl-border)] px-4 py-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-[var(--hl-primary)]"
                />
                <span>Active (visible on storefront &amp; mobile app)</span>
              </label>

              {formError && (
                <p role="alert" className="text-sm text-[var(--hl-error)]">
                  {formError}
                </p>
              )}

              <div className="mt-2 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="min-h-10 rounded-xl border border-[var(--hl-border)] px-4 text-sm font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-10 rounded-xl bg-[var(--hl-primary)] px-5 text-sm font-bold text-white disabled:opacity-50"
                >
                  {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          role="presentation"
          className="fixed inset-0 z-[100] grid place-items-center bg-[#19151f]/40 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busyId) setConfirmDelete(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-social-title"
            className="w-full max-w-md rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-white p-6 shadow-[var(--hl-shadow-lg)]"
          >
            <h2 id="delete-social-title" className="text-xl font-bold">
              Delete Social Link
            </h2>
            <p className="mt-2 text-sm text-[var(--hl-muted)]">
              Remove the <strong>{platformLabel(confirmDelete.platform)}</strong> link from your store? This action cannot be undone.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setConfirmDelete(null)}
                className="min-h-10 rounded-xl border border-[var(--hl-border)] px-4 text-sm font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => void handleDelete()}
                className="min-h-10 rounded-xl bg-[var(--hl-error)] px-5 text-sm font-bold text-white disabled:opacity-50"
              >
                {busyId ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
