"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ApiError } from '../../lib/api';
import { promotionsService, rupees, type OfferInput } from './promotions';

type Option = {
  id: string;
  name: string;
  parent?: { name: string } | null;
  images?: { url: string }[];
  variants?: { id: string; sku: string; pricePaise: number }[];
};

const cls = 'mt-2 w-full rounded-xl border border-[var(--hl-border)] bg-white px-4 py-3 text-base';
const card = 'rounded-2xl border border-[var(--hl-border)] bg-white p-5 shadow-sm sm:p-7';
const iso = (value: string) => (value ? new Date(`${value}:00+05:30`).toISOString() : null);
const local = (value?: string | null) =>
  value ? new Date(new Date(value).getTime() + 330 * 60000).toISOString().slice(0, 16) : '';
const msg = (error: unknown) => (error instanceof ApiError ? error.message : 'Please try again.');

export function PromotionEditorPage({
  type: initialType,
  id,
}: {
  type?: 'automatic' | 'coupon';
  id?: string;
}) {
  const router = useRouter();
  const [type, setType] = useState<'AUTOMATIC' | 'COUPON'>(initialType === 'coupon' ? 'COUPON' : 'AUTOMATIC');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [kind, setKind] = useState<'FIXED' | 'PERCENTAGE'>('PERCENTAGE');
  const [value, setValue] = useState('');
  const [appliesTo, setAppliesTo] = useState<'ALL' | 'CATEGORIES' | 'PRODUCTS'>('ALL');
  const [targetType, setTargetType] = useState<'product' | 'category'>('category');
  const [targetIds, setTargetIds] = useState<string[]>([]);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [minimum, setMinimum] = useState('');
  const [limit, setLimit] = useState('');
  const [perCustomer, setPerCustomer] = useState('');
  const [stack, setStack] = useState(true);
  const [showInPopup, setShowInPopup] = useState(false);
  const [showInOffersSection, setShowInOffersSection] = useState(true);
  const [shareWithVerifiedCustomers, setShareWithVerifiedCustomers] = useState(false);
  const [verifiedCount, setVerifiedCount] = useState<number | null>(null);

  const [options, setOptions] = useState<Option[]>([]);
  const [search, setSearch] = useState('');
  const [lookupPage, setLookupPage] = useState(1);
  const [lookupError, setLookupError] = useState('');
  const [selectedLabels, setSelectedLabels] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    promotionsService
      .verifiedCustomersCount()
      .then(r => setVerifiedCount(r.count))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!id || !initialType) return;
    promotionsService
      .detail(initialType, id)
      .then(offer => {
        setType(offer.type);
        setName(offer.name);
        setCode(offer.code ?? '');
        setKind(offer.kind);
        setValue(
          String(
            offer.kind === 'FIXED'
              ? (offer.amountPaise ?? 0) / 100
              : (offer.percentBasisPoints ?? 0) / 100,
          ),
        );
        setStart(local(offer.startsAt));
        setEnd(local(offer.type === 'COUPON' ? offer.expiresAt : offer.endsAt));
        setMinimum(offer.minimumCartPaise == null ? '' : String(offer.minimumCartPaise / 100));
        setLimit(offer.usageLimit == null ? '' : String(offer.usageLimit));
        setPerCustomer(offer.perCustomerLimit == null ? '' : String(offer.perCustomerLimit));
        setStack(offer.allowStacking ?? true);
        setShowInPopup(offer.showInPopup ?? false);
        setShowInOffersSection(offer.showInOffersSection ?? true);

        if (offer.type === 'AUTOMATIC') {
          setTargetType(offer.productId ? 'product' : 'category');
          setTargetIds([offer.productId ?? offer.categoryId ?? ''].filter(Boolean));
        } else {
          const products = offer.products ?? [];
          const categories = offer.categories ?? [];
          const resolvedAppliesTo =
            offer.appliesTo ??
            (offer.scope === 'SELECTED'
              ? categories.length
                ? 'CATEGORIES'
                : 'PRODUCTS'
              : 'ALL');
          setAppliesTo(resolvedAppliesTo);
          if (resolvedAppliesTo === 'PRODUCTS') {
            setTargetType('product');
            setTargetIds(products.map(link => link.productId));
            setSelectedLabels(prev => ({
              ...prev,
              ...Object.fromEntries(
                products.filter(l => l.product?.name).map(l => [l.productId, l.product!.name]),
              ),
            }));
          } else if (resolvedAppliesTo === 'CATEGORIES') {
            setTargetType('category');
            setTargetIds(categories.map(link => link.categoryId));
            setSelectedLabels(prev => ({
              ...prev,
              ...Object.fromEntries(
                categories.filter(l => l.category?.name).map(l => [l.categoryId, l.category!.name]),
              ),
            }));
          } else {
            setTargetIds([]);
          }
        }
        setLoading(false);
      })
      .catch(cause => {
        setError(msg(cause));
        setLoading(false);
      });
  }, [id, initialType]);

  const effectiveLookupType =
    type === 'COUPON'
      ? appliesTo === 'PRODUCTS'
        ? 'product'
        : appliesTo === 'CATEGORIES'
          ? 'category'
          : null
      : targetType;

  useEffect(() => {
    if (!effectiveLookupType) return;
    let active = true;
    promotionsService
      .options(effectiveLookupType, search, lookupPage)
      .then(values => {
        if (!active) return;
        setOptions(values);
        setLookupError('');
        setSelectedLabels(previous =>
          Object.fromEntries([
            ...Object.entries(previous),
            ...values.map(v => [v.id, v.name]),
          ]),
        );
      })
      .catch(cause => {
        if (active) setLookupError(msg(cause));
      });
    return () => {
      active = false;
    };
  }, [effectiveLookupType, search, lookupPage]);

  const body = (): OfferInput => ({
    type,
    name: name.trim(),
    kind,
    amountPaise: kind === 'FIXED' ? Math.round(Number(value) * 100) : null,
    percentBasisPoints: kind === 'PERCENTAGE' ? Math.round(Number(value) * 100) : null,
    startsAt: iso(start),
    ...(type === 'AUTOMATIC'
      ? {
          endsAt: iso(end),
          productId: targetType === 'product' ? (targetIds[0] ?? null) : null,
          categoryId: targetType === 'category' ? (targetIds[0] ?? null) : null,
          shareWithVerifiedCustomers,
        }
      : {
          code: code.trim().toUpperCase(),
          expiresAt: iso(end),
          appliesTo,
          scope: appliesTo === 'ALL' ? 'CART' : 'SELECTED',
          productIds: appliesTo === 'PRODUCTS' ? targetIds : [],
          categoryIds: appliesTo === 'CATEGORIES' ? targetIds : [],
          collectionIds: [],
          minimumCartPaise: minimum ? Math.round(Number(minimum) * 100) : null,
          usageLimit: limit ? Number(limit) : null,
          perCustomerLimit: perCustomer ? Number(perCustomer) : null,
          allowStacking: stack,
          showInPopup,
          showInOffersSection,
        }),
  });

  const save = async (publish: boolean) => {
    setBusy(true);
    setError('');
    try {
      const payload = body();
      if (publish) payload.lifecycle = 'PUBLISHED';
      const offer = id
        ? await promotionsService.update(type, id, payload)
        : await promotionsService.create(payload);
      if (publish) {
        await promotionsService.lifecycle(type, offer.id, 'publish');
        if (shareWithVerifiedCustomers && type === 'AUTOMATIC') {
          await promotionsService.share(offer.id).catch(() => undefined);
        }
      }
      router.push(`/admin/promotions/${type.toLowerCase()}/${offer.id}`);
      router.refresh();
    } catch (cause) {
      setError(msg(cause));
    } finally {
      setBusy(false);
    }
  };

  const selectAllVisible = () => {
    setTargetIds(prev => [...new Set([...prev, ...options.map(o => o.id)])]);
  };

  if (loading) return <p>Loading promotion…</p>;

  return (
    <section className="min-w-0 pb-16">
      <Link href="/admin/promotions" className="text-sm font-semibold text-[var(--hl-primary)]">
        ← Back to promotions
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--hl-accent)]">
            Merchandising
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl">
            {id ? 'Edit promotion' : 'Create promotion'}
          </h1>
        </div>
        <button
          disabled={busy}
          onClick={() => void save(false)}
          className="min-h-11 rounded-xl bg-[var(--hl-primary)] px-6 font-semibold text-white disabled:opacity-50"
        >
          {id ? 'Save changes' : 'Save draft'}
        </button>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
        <div className="grid gap-6">
          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Offer</h2>
            <label className="mt-4 block text-sm font-semibold">
              Offer type
              <select
                disabled={Boolean(id)}
                value={type}
                onChange={event => {
                  setType(event.target.value as typeof type);
                  setTargetIds([]);
                  setSearch('');
                  setLookupPage(1);
                }}
                className={cls}
              >
                <option value="AUTOMATIC">Automatic discount</option>
                <option value="COUPON">Coupon code</option>
              </select>
            </label>
            <label className="mt-4 block text-sm font-semibold">
              Internal name
              <input
                value={name}
                onChange={event => setName(event.target.value)}
                className={cls}
                required
              />
            </label>
            {type === 'COUPON' && (
              <label className="mt-4 block text-sm font-semibold">
                Coupon code
                <input
                  value={code}
                  onChange={event => setCode(event.target.value.toUpperCase())}
                  className={cls}
                  required
                />
              </label>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Discount type
                <select
                  value={kind}
                  onChange={event => setKind(event.target.value as typeof kind)}
                  className={cls}
                >
                  <option value="PERCENTAGE">Percentage off</option>
                  <option value="FIXED">Fixed amount</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                {kind === 'FIXED'
                  ? `Amount (${type === 'COUPON' ? '₹ per cart' : '₹ per item'})`
                  : 'Percent off'}
                <input
                  type="number"
                  min="0.01"
                  max={kind === 'PERCENTAGE' ? '100' : undefined}
                  step="0.01"
                  value={value}
                  onChange={event => setValue(event.target.value)}
                  className={cls}
                  required
                />
              </label>
            </div>
          </section>

          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Eligibility</h2>
            {type === 'COUPON' ? (
              <>
                <div className="mt-4 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Applies to">
                  {(
                    [
                      { value: 'ALL', label: 'All Products', desc: 'Entire store' },
                      { value: 'CATEGORIES', label: 'Specific Categories', desc: 'Pick 1 or more' },
                      { value: 'PRODUCTS', label: 'Specific Products', desc: 'Pick 1 or more' },
                    ] as const
                  ).map(opt => {
                    const active = appliesTo === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setAppliesTo(opt.value);
                          setTargetIds([]);
                          setSearch('');
                          setLookupPage(1);
                        }}
                        className={`rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? 'border-[var(--hl-primary)] bg-[var(--hl-page)]'
                            : 'border-[var(--hl-border)] bg-white hover:bg-[var(--hl-page)]/50'
                        }`}
                      >
                        <strong className="block text-sm font-semibold text-[var(--hl-ink)]">
                          {opt.label}
                        </strong>
                        <span className="mt-0.5 block text-xs text-[var(--hl-muted)]">{opt.desc}</span>
                      </button>
                    );
                  })}
                </div>

                {appliesTo !== 'ALL' && (
                  <div className="mt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[var(--hl-page)] px-3 py-1 text-xs font-bold text-[var(--hl-primary)]">
                        {targetIds.length} selected
                      </span>
                      <div className="flex items-center gap-3 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={selectAllVisible}
                          className="text-[var(--hl-primary)] hover:underline"
                        >
                          {appliesTo === 'PRODUCTS' ? 'Select all visible' : 'Select all'}
                        </button>
                        {targetIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setTargetIds([])}
                            className="text-[var(--hl-error)] hover:underline"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    {targetIds.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {targetIds.map(tid => (
                          <span
                            key={tid}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hl-border)] bg-[var(--hl-page)] px-3 py-1 text-xs font-semibold text-[var(--hl-ink)]"
                          >
                            <span>{selectedLabels[tid] ?? tid}</span>
                            <button
                              type="button"
                              aria-label={`Remove ${selectedLabels[tid] ?? tid}`}
                              onClick={() => setTargetIds(prev => prev.filter(x => x !== tid))}
                              className="text-[var(--hl-muted)] hover:text-[var(--hl-ink)]"
                            >
                              <X size={13} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <label className="mt-4 block text-sm font-semibold">
                      {appliesTo === 'CATEGORIES' ? 'Search categories' : 'Search products by name or SKU'}
                      <input
                        value={search}
                        onChange={event => {
                          setSearch(event.target.value);
                          setLookupPage(1);
                        }}
                        placeholder={
                          appliesTo === 'CATEGORIES' ? 'Filter categories…' : 'Search product name or SKU…'
                        }
                        className={cls}
                      />
                    </label>

                    {lookupError && (
                      <p role="alert" className="mt-2 text-sm text-[var(--hl-error)]">
                        {lookupError}{' '}
                        <button type="button" onClick={() => setLookupPage(p => p + 1)} className="underline">
                          Retry
                        </button>
                      </p>
                    )}

                    <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-[var(--hl-border)] p-2">
                      {options.map(option => {
                        const checked = targetIds.includes(option.id);
                        const firstVariant = option.variants?.[0];
                        const thumbUrl = option.images?.[0]?.url;
                        return (
                          <label
                            key={option.id}
                            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg p-2 text-sm hover:bg-[var(--hl-page)]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={event =>
                                setTargetIds(
                                  event.target.checked
                                    ? [...targetIds, option.id]
                                    : targetIds.filter(x => x !== option.id),
                                )
                              }
                            />
                            {appliesTo === 'PRODUCTS' && (
                              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[#E5D6C4]">
                                {thumbUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={thumbUrl}
                                    alt={option.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : null}
                              </span>
                            )}
                            <span className="min-w-0 flex-1 truncate">
                              {option.parent ? `${option.parent.name} / ` : ''}
                              {option.name}
                            </span>
                            {appliesTo === 'PRODUCTS' && firstVariant && (
                              <span className="shrink-0 text-xs font-semibold text-[var(--hl-muted)] tabular-nums">
                                {rupees(firstVariant.pricePaise)}
                              </span>
                            )}
                          </label>
                        );
                      })}
                      {!options.length && !lookupError && (
                        <p className="p-2 text-sm text-[var(--hl-muted)]">No matches.</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setLookupPage(page => page + 1)}
                      className="mt-3 text-sm font-semibold text-[var(--hl-primary)]"
                    >
                      More results
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <label className="mt-4 block text-sm font-semibold">
                  Choose from
                  <select
                    value={targetType}
                    onChange={event => {
                      setTargetType(event.target.value as 'product' | 'category');
                      setTargetIds([]);
                    }}
                    className={cls}
                  >
                    <option value="product">Products</option>
                    <option value="category">Categories (including descendants)</option>
                  </select>
                </label>
                <label className="mt-4 block text-sm font-semibold">
                  Search existing {targetType === 'category' ? 'categories' : 'products'}
                  <input
                    value={search}
                    onChange={event => {
                      setSearch(event.target.value);
                      setLookupPage(1);
                    }}
                    className={cls}
                  />
                </label>
                {lookupError && (
                  <p role="alert" className="mt-2 text-sm text-[var(--hl-error)]">
                    {lookupError}{' '}
                    <button type="button" onClick={() => setLookupPage(p => p + 1)}>
                      Retry
                    </button>
                  </p>
                )}
                <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border border-[var(--hl-border)] p-2">
                  {options.map(option => (
                    <label
                      key={option.id}
                      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg p-2 text-sm hover:bg-[var(--hl-page)]"
                    >
                      <input
                        type="radio"
                        name="target"
                        checked={targetIds.includes(option.id)}
                        onChange={() => setTargetIds([option.id])}
                      />
                      <span>
                        {option.parent ? `${option.parent.name} / ` : ''}
                        {option.name}
                      </span>
                    </label>
                  ))}
                  {!options.length && !lookupError && (
                    <p className="p-2 text-sm text-[var(--hl-muted)]">No matches.</p>
                  )}
                </div>
                <p className="mt-2 text-xs text-[var(--hl-muted)]">
                  Selected: {targetIds.map(tid => selectedLabels[tid] ?? tid).join(', ') || 'none'}
                </p>
                <button
                  type="button"
                  onClick={() => setLookupPage(page => page + 1)}
                  className="mt-3 text-sm font-semibold text-[var(--hl-primary)]"
                >
                  More results
                </button>
              </>
            )}
          </section>

          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Schedule</h2>
            <p className="mt-1 text-sm text-[var(--hl-muted)]">
              Times shown in India Standard Time (UTC+05:30). Start inclusive, end exclusive.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Starts at
                <input
                  type="datetime-local"
                  value={start}
                  onChange={event => setStart(event.target.value)}
                  className={cls}
                />
              </label>
              <label className="text-sm font-semibold">
                Ends at
                <input
                  type="datetime-local"
                  value={end}
                  onChange={event => setEnd(event.target.value)}
                  className={cls}
                />
              </label>
            </div>
          </section>

          {type === 'AUTOMATIC' && (
            <section className={card}>
              <h2 className="font-[family-name:var(--font-display)] text-2xl">
                Customer email campaign
              </h2>
              <p className="mt-1 text-sm text-[var(--hl-muted)]">
                Announce this discount to your verified customer community with an editorial price-led email showcase.
              </p>
              <label className="mt-4 flex cursor-pointer select-none items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={shareWithVerifiedCustomers}
                  onChange={e => setShareWithVerifiedCustomers(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-[var(--hl-border)] text-[var(--hl-primary)] focus:ring-[var(--hl-primary)]"
                />
                <div>
                  <span className="font-semibold text-[var(--hl-ink)]">
                    Share this discount via email with verified customers
                  </span>
                  {verifiedCount !== null && (
                    <span className="ml-2 inline-flex items-center rounded-full bg-[var(--hl-page)] px-2 py-0.5 text-xs font-bold text-[var(--hl-muted)]">
                      {verifiedCount} verified {verifiedCount === 1 ? 'customer' : 'customers'}
                    </span>
                  )}
                  <p className="mt-1 text-xs text-[var(--hl-muted)]">
                    When published, active email-verified customers will receive an editorial email highlighting this{' '}
                    {targetType === 'category' ? 'category collection' : 'product deal'} with direct shopping links.
                  </p>
                </div>
              </label>
            </section>
          )}

          {type === 'COUPON' && (
            <section className={card}>
              <h2 className="font-[family-name:var(--font-display)] text-2xl">
                Usage, visibility &amp; combinations
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <label className="text-sm font-semibold">
                  Minimum merchandise (₹)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={minimum}
                    onChange={event => setMinimum(event.target.value)}
                    className={cls}
                  />
                </label>
                <label className="text-sm font-semibold">
                  Overall use limit
                  <input
                    type="number"
                    min="1"
                    value={limit}
                    onChange={event => setLimit(event.target.value)}
                    className={cls}
                  />
                </label>
                <label className="text-sm font-semibold">
                  Per customer limit
                  <input
                    type="number"
                    min="1"
                    value={perCustomer}
                    onChange={event => setPerCustomer(event.target.value)}
                    className={cls}
                  />
                </label>
              </div>
              <label className="mt-5 flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={showInPopup}
                  onChange={event => setShowInPopup(event.target.checked)}
                />
                <span>Show in Storefront Popup</span>
              </label>
              <label className="mt-4 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={showInOffersSection}
                  onChange={event => setShowInOffersSection(event.target.checked)}
                />
                <span>
                  <span className="font-medium">Show in Coupons &amp; Offers section</span>
                  <span className="mt-0.5 block text-xs text-[var(--hl-muted)]">
                    When unchecked, this coupon stays secret and hidden from the Coupons &amp; Offers section—share it personally with a customer; it will still work when entered manually in Cart.
                  </span>
                </span>
              </label>
              <label className="mt-4 flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={stack}
                  onChange={event => setStack(event.target.checked)}
                />
                <span>Combine with automatic offers</span>
              </label>
            </section>
          )}
        </div>

        <aside className="grid content-start gap-6">
          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Offer summary</h2>
            <p className="mt-3 text-sm">
              {kind === 'FIXED'
                ? `${rupees(Math.round(Number(value || 0) * 100))} ${type === 'COUPON' ? 'per cart' : 'per eligible item'}`
                : `${value || 0}% off`}{' '}
              {type === 'COUPON' ? `with code ${code || '—'}` : 'automatically'}.
            </p>
            {type === 'COUPON' && (
              <div className="mt-3 space-y-1 text-xs text-[var(--hl-muted)]">
                <p>
                  Applies to:{' '}
                  <strong className="text-[var(--hl-ink)]">
                    {appliesTo === 'ALL'
                      ? 'All Products'
                      : appliesTo === 'CATEGORIES'
                        ? `${targetIds.length} Categories`
                        : `${targetIds.length} Products`}
                  </strong>
                </p>
                <p>
                  Visibility:{' '}
                  <strong className="text-[var(--hl-ink)]">
                    {showInOffersSection ? 'Public (Coupons & Offers)' : 'Secret (Code-only)'}
                  </strong>
                </p>
                <p>
                  Minimum is measured after automatic discounts.{' '}
                  {stack ? 'Can combine.' : 'Best of coupon or automatic offers wins.'}
                </p>
              </div>
            )}
            <button
              disabled={busy}
              onClick={() => void save(true)}
              className="mt-5 min-h-11 w-full rounded-xl bg-[var(--hl-primary)] px-4 font-semibold text-white disabled:opacity-50"
            >
              {start && new Date(iso(start)!) > new Date() ? 'Schedule' : 'Publish offer'}
            </button>
          </section>
        </aside>
      </div>

      {error && (
        <p role="alert" className="mt-5 text-sm text-[var(--hl-error)]">
          {error}
        </p>
      )}
    </section>
  );
}
