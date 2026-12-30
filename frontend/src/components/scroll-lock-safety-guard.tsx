'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { hasActiveScrollLocks, resetAllScrollLocks } from '../lib/scroll-lock';

const ACTIVE_OVERLAY = [
  '[role="dialog"][aria-modal="true"]:not([aria-hidden="true"])',
  '.store-search-layer',
  '.store-drawer.is-open',
  '.shop-filter-layer.is-open',
  '#initial-splash:not(.is-leaving)',
  '.branded-loader.fixed.pointer-events-auto',
  '[data-navigation-loader].pointer-events-auto',
  '[aria-label="Close navigation overlay"]',
  '[data-scroll-lock-owner="true"]',
].join(',');

export function ScrollLockSafetyGuard() {
  const pathname = usePathname();
  useEffect(() => {
    let timer: number | undefined;
    const check = () => {
      window.clearTimeout(timer);
      // Let route effects and short exit animations release their own locks first.
      timer = window.setTimeout(() => {
        if ([...document.querySelectorAll<HTMLElement>(ACTIVE_OVERLAY)].some(element =>
          element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden'
        )) return;
        if (hasActiveScrollLocks() || document.documentElement.style.overflow === 'hidden' ||
          document.body.style.overflow === 'hidden' || document.body.style.position === 'fixed') {
          resetAllScrollLocks();
        }
      }, 400);
    };
    check();
    const splashObserver = new MutationObserver(check);
    splashObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-hl-splash-seen'] });
    window.addEventListener('popstate', check);
    window.addEventListener('pageshow', check);
    return () => {
      window.clearTimeout(timer);
      splashObserver.disconnect();
      window.removeEventListener('popstate', check);
      window.removeEventListener('pageshow', check);
    };
  }, [pathname]);
  return null;
}
