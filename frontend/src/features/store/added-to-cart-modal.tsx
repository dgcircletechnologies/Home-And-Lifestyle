'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useBodyScrollLock } from '../../lib/scroll-lock';

type AddedToCartModalProps = {
  onClose: () => void;
  productName: string;
  variantSummary?: string;
  sku?: string;
  priceLabel?: string;
};

export function AddedToCartModal({
  onClose,
  productName,
  variantSummary,
  sku,
  priceLabel,
}: AddedToCartModalProps) {
  const [visible, setVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const okButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useBodyScrollLock(visible);

  const finishClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!closingRef.current) return;
    closingRef.current = false;
    returnFocusRef.current?.focus();
    onClose();
  }, [onClose]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishClose();
      return;
    }
    setVisible(false);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(finishClose, 230);
  }, [finishClose]);

  useEffect(() => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    let frame1 = 0;
    let frame2 = 0;
    frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        setVisible(true);
        okButtonRef.current?.focus();
      });
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
      document.removeEventListener('keydown', onKeyDown);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [requestClose]);

  return (
    <div
      className={`fixed inset-0 z-[95] flex items-center justify-center p-4 ${visible ? '' : 'pointer-events-none'}`}
      onClick={event => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 ease-out motion-reduce:transition-none ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="added-to-cart-title"
        onClick={event => event.stopPropagation()}
        onTransitionEnd={event => {
          if (event.target === cardRef.current && event.propertyName === 'transform' && closingRef.current) {
            finishClose();
          }
        }}
        className={`relative z-10 w-full max-w-sm rounded-2xl border border-[#e5dfd7] bg-store-ivory p-6 text-center text-store-charcoal antialiased shadow-[0_20px_50px_rgba(31,27,30,0.22),0_4px_12px_rgba(31,27,30,0.08)] transition-[opacity,transform] motion-reduce:transition-none ${
          visible
            ? 'opacity-100 scale-100 duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)]'
            : 'opacity-0 scale-75 duration-[200ms] ease-in'
        }`}
      >
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e3ece5] text-store-charcoal ring-1 ring-store-charcoal/15"
          aria-hidden="true"
        >
          <Check size={24} strokeWidth={2.5} />
        </div>
        <h2
          id="added-to-cart-title"
          className="mt-4 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-store-charcoal"
        >
          <StoreItalicLastWord text="Added To Cart"/>
        </h2>
        <p className="mt-1.5 text-sm font-medium text-store-charcoal">{productName}</p>
        {(variantSummary || sku || priceLabel) && (
          <p className="mt-1 text-xs text-[#605954]">
            {[variantSummary, sku ? `SKU ${sku}` : '', priceLabel].filter(Boolean).join(' · ')}
          </p>
        )}
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            ref={okButtonRef}
            type="button"
            onClick={requestClose}
            className="store-added-modal-ok w-full min-h-11 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-charcoal"
          >
            OK
          </button>
          <Link
            href="/cart"
            className="inline-flex w-full min-h-10 items-center justify-center rounded-full border border-black/15 bg-white/75 px-5 py-2 text-sm font-semibold text-store-charcoal no-underline transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-charcoal"
          >
            View Cart
          </Link>
        </div>
      </div>
    </div>
  );
}
