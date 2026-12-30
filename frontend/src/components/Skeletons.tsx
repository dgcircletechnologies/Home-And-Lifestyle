'use client';

/**
 * Reusable warm shimmer skeleton components matched to Home & Lifestyle card
 * dimensions so in-page loading states never cause layout shift or cold grey/blue flashes.
 */

export function ProductCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5D6C4]/70 bg-white shadow-[0_4px_14px_rgba(37,34,31,0.06)]"
    >
      <div className="skeleton-shimmer aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
        <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
        <div className="skeleton-shimmer my-1 h-4 w-1/2 rounded-md" />
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="skeleton-shimmer h-5 w-20 rounded-md" />
          <div className="skeleton-shimmer h-9 w-24 rounded-full" />
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="store-product-grid relative z-0"
      role="status"
      aria-live="polite"
      aria-label="Loading products"
    >
      {Array.from({ length: count }, (_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function OrderCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="store-orders-card overflow-hidden rounded-2xl border border-[#E5D6C4] bg-white"
    >
      <div className="border-b border-[#E5D6C4]/80 bg-[#FAF6F1] px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="skeleton-shimmer h-10 w-10 shrink-0 rounded-xl" />
          <div className="space-y-1.5">
            <div className="skeleton-shimmer h-2.5 w-14 rounded" />
            <div className="skeleton-shimmer h-4 w-28 rounded" />
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className="skeleton-shimmer h-6 w-20 rounded-full" />
          <div className="skeleton-shimmer h-6 w-16 rounded-full" />
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <div className="skeleton-shimmer h-2.5 w-10 rounded" />
            <div className="skeleton-shimmer h-3.5 w-20 rounded" />
          </div>
          <div className="space-y-1">
            <div className="skeleton-shimmer h-2.5 w-10 rounded" />
            <div className="skeleton-shimmer h-3.5 w-16 rounded" />
          </div>
          <div className="space-y-1">
            <div className="skeleton-shimmer h-2.5 w-10 rounded" />
            <div className="skeleton-shimmer h-3.5 w-16 rounded" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="skeleton-shimmer h-[72px] w-[72px] shrink-0 rounded-xl sm:h-[84px] sm:w-[84px]" />
          <div className="space-y-2">
            <div className="skeleton-shimmer h-4 w-44 rounded" />
            <div className="skeleton-shimmer h-3 w-28 rounded" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="skeleton-shimmer h-9 flex-1 rounded-full md:w-28 md:flex-none" />
          <div className="skeleton-shimmer h-9 flex-1 rounded-full md:w-28 md:flex-none" />
        </div>
      </div>
    </article>
  );
}

export function OrderListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      className="store-orders-list grid grid-cols-1 gap-5 md:gap-6"
      role="status"
      aria-live="polite"
      aria-label="Loading orders"
    >
      {Array.from({ length: count }, (_, idx) => (
        <OrderCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function CartItemSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="store-cart-item rounded-2xl border border-[#E5D6C4]/80 bg-white p-4"
    >
      <div className="skeleton-shimmer aspect-square w-24 shrink-0 rounded-xl sm:w-28" />
      <div className="flex flex-1 flex-col gap-2.5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="skeleton-shimmer h-4 w-3/4 rounded" />
            <div className="skeleton-shimmer h-3 w-1/3 rounded" />
          </div>
          <div className="skeleton-shimmer h-4 w-16 rounded" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <div className="skeleton-shimmer h-4 w-20 rounded" />
          <div className="skeleton-shimmer h-9 w-24 rounded-full" />
          <div className="skeleton-shimmer h-5 w-16 rounded" />
        </div>
      </div>
    </article>
  );
}

export function CartSummarySkeleton() {
  return (
    <aside
      aria-hidden="true"
      className="store-cart-summary rounded-2xl border border-[#E5D6C4] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="skeleton-shimmer h-3 w-20 rounded" />
      <div className="mt-2 flex items-center justify-between">
        <div className="skeleton-shimmer h-7 w-40 rounded" />
        <div className="skeleton-shimmer h-4 w-14 rounded" />
      </div>
      <div className="mt-6 space-y-3 border-t border-[#E5D6C4]/70 pt-4">
        <div className="flex justify-between">
          <div className="skeleton-shimmer h-4 w-28 rounded" />
          <div className="skeleton-shimmer h-4 w-16 rounded" />
        </div>
        <div className="flex justify-between">
          <div className="skeleton-shimmer h-4 w-20 rounded" />
          <div className="skeleton-shimmer h-4 w-16 rounded" />
        </div>
        <div className="flex justify-between border-t border-[#E5D6C4]/70 pt-3">
          <div className="skeleton-shimmer h-5 w-32 rounded" />
          <div className="skeleton-shimmer h-5 w-20 rounded" />
        </div>
      </div>
      <div className="skeleton-shimmer mt-5 h-16 w-full rounded-xl" />
      <div className="skeleton-shimmer mt-4 h-12 w-full rounded-full" />
    </aside>
  );
}

export function CartPageSkeleton() {
  return (
    <div className="store-cart-layout" role="status" aria-live="polite" aria-label="Loading cart">
      <section className="store-cart-items">
        <div className="store-cart-items-head">
          <div className="skeleton-shimmer h-7 w-36 rounded" />
          <div className="skeleton-shimmer h-4 w-16 rounded" />
        </div>
        <CartItemSkeleton />
        <CartItemSkeleton />
      </section>
      <CartSummarySkeleton />
    </div>
  );
}

export function WishlistCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_4px_14px_rgba(37,34,31,0.08)] md:shadow-sm"
    >
      <div className="skeleton-shimmer aspect-square w-full rounded-t-2xl" />
      <div className="flex flex-1 flex-col gap-1.5 p-2.5 md:gap-2 md:p-4">
        <div className="skeleton-shimmer h-3.5 w-4/5 rounded md:h-4" />
        <div className="skeleton-shimmer my-1 h-3.5 w-1/2 rounded md:my-1.5 md:h-4" />
        <div className="mt-auto pt-1.5 md:pt-2">
          <div className="skeleton-shimmer h-8 w-full rounded-full md:h-[42px]" />
        </div>
      </div>
    </article>
  );
}

export function WishlistGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="mt-5 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-3 md:gap-5 lg:grid-cols-4"
      role="status"
      aria-live="polite"
      aria-label="Loading wishlist"
    >
      {Array.from({ length: count }, (_, idx) => (
        <WishlistCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function AddressCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="store-address-card flex flex-col justify-between rounded-2xl border border-[#E5D6C4] bg-white p-5"
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="skeleton-shimmer h-4 w-16 rounded-full" />
          <div className="skeleton-shimmer h-5 w-14 rounded-full" />
        </div>
        <div className="skeleton-shimmer h-5 w-36 rounded" />
        <div className="skeleton-shimmer h-3.5 w-full rounded" />
        <div className="skeleton-shimmer h-3.5 w-3/4 rounded" />
        <div className="skeleton-shimmer h-3.5 w-28 rounded" />
      </div>
      <div className="mt-5 flex gap-2 border-t border-[#E5D6C4]/70 pt-4">
        <div className="skeleton-shimmer h-8 w-16 rounded-full" />
        <div className="skeleton-shimmer h-8 w-20 rounded-full" />
      </div>
    </article>
  );
}

export function AddressGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      className="store-address-list"
      role="status"
      aria-live="polite"
      aria-label="Loading addresses"
    >
      {Array.from({ length: count }, (_, idx) => (
        <AddressCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ProfileCardSkeleton() {
  return (
    <div
      className="rounded-2xl border border-[#E5D6C4] bg-white p-5 shadow-[0_4px_18px_rgba(37,34,31,0.05)] sm:p-7"
      role="status"
      aria-live="polite"
      aria-label="Loading profile"
    >
      <div className="flex items-center gap-4 sm:gap-5">
        <div className="skeleton-shimmer h-16 w-16 shrink-0 rounded-full sm:h-20 sm:w-20" />
        <div className="flex-1 space-y-2">
          <div className="skeleton-shimmer h-3 w-24 rounded" />
          <div className="skeleton-shimmer h-6 w-48 rounded" />
          <div className="skeleton-shimmer h-4 w-56 rounded" />
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="skeleton-shimmer h-11 w-full rounded-xl" />
        <div className="skeleton-shimmer h-11 w-full rounded-xl" />
        <div className="skeleton-shimmer h-11 w-full rounded-xl" />
        <div className="skeleton-shimmer h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function OrderDetailSkeleton() {
  return (
    <div className="store-order-page" role="status" aria-live="polite" aria-label="Loading order details">
      <div className="skeleton-shimmer mb-4 h-4 w-40 rounded" />
      <div className="skeleton-shimmer mb-2 h-9 w-56 rounded" />
      <div className="skeleton-shimmer mb-6 h-4 w-44 rounded" />
      <div className="store-order-meta">
        <div className="space-y-1.5"><div className="skeleton-shimmer h-3 w-20 rounded" /><div className="skeleton-shimmer h-6 w-24 rounded-full" /></div>
        <div className="space-y-1.5"><div className="skeleton-shimmer h-3 w-20 rounded" /><div className="skeleton-shimmer h-6 w-24 rounded-full" /></div>
        <div className="space-y-1.5"><div className="skeleton-shimmer h-3 w-20 rounded" /><div className="skeleton-shimmer h-6 w-24 rounded" /></div>
      </div>
      <div className="store-order-layout mt-6">
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#E5D6C4] bg-white p-6 space-y-4">
            <div className="skeleton-shimmer h-6 w-48 rounded" />
            <div className="skeleton-shimmer h-12 w-full rounded-xl" />
            <div className="skeleton-shimmer h-12 w-full rounded-xl" />
          </div>
          <div className="rounded-2xl border border-[#E5D6C4] bg-white p-6 space-y-4">
            <div className="skeleton-shimmer h-6 w-44 rounded" />
            <div className="skeleton-shimmer h-16 w-full rounded-xl" />
          </div>
        </div>
        <CartSummarySkeleton />
      </div>
    </div>
  );
}
