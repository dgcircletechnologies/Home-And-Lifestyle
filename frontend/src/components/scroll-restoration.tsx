'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { usePageLoad } from './page-load-context';

const STORAGE_KEY = 'hl_scroll_positions_v1';
const MAX_ENTRIES = 50;

type PendingRestore = {
  type: 'popstate' | 'forward';
  route: string;
};

function readStore(): Record<string, number> {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function writeStore(map: Record<string, number>) {
  try {
    const entries = Object.entries(map);
    const trimmed = entries.length > MAX_ENTRIES ? Object.fromEntries(entries.slice(-MAX_ENTRIES)) : map;
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    /* Ignore storage errors in restricted environments. */
  }
}

function isScrollLocked(): boolean {
  const htmlOverflow = document.documentElement.style.overflow;
  const bodyOverflow = document.body.style.overflow;
  if (htmlOverflow === 'hidden' || bodyOverflow === 'hidden') return true;
  if (document.querySelector('#initial-splash:not(.is-leaving)')) return true;
  const navLoader = document.querySelector('[data-navigation-loader]');
  if (navLoader && getComputedStyle(navLoader).pointerEvents !== 'none') return true;
  return false;
}

/**
 * Coordinates scroll restoration across forward navigations and browser Back/Forward
 * (`popstate`), preventing async-loading pages from clamping scroll to the Footer.
 */
export function ScrollRestorationManager() {
  const pathname = usePathname();
  const { isPageLoading } = usePageLoad();
  const activeRouteRef = useRef('');
  const prevPathnameRef = useRef<string | null>(null);
  const pendingRestoreRef = useRef<PendingRestore | null>(null);
  const positionsRef = useRef<Record<string, number>>({});

  useEffect(() => {
    positionsRef.current = readStore();
    activeRouteRef.current = window.location.pathname + window.location.search;
    prevPathnameRef.current = pathname;

    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';

    const saveCurrentScroll = () => {
      if (!activeRouteRef.current || isScrollLocked() || pendingRestoreRef.current !== null) return;
      positionsRef.current[activeRouteRef.current] = Math.round(window.scrollY);
      writeStore(positionsRef.current);
    };

    const onScroll = () => {
      saveCurrentScroll();
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) return;
      saveCurrentScroll();
    };

    const onPopState = () => {
      const nextRoute = window.location.pathname + window.location.search;
      pendingRestoreRef.current = { type: 'popstate', route: nextRoute };
      activeRouteRef.current = nextRoute;
      // Reset to top while async content mounts so CSS scroll anchoring cannot pin the Footer.
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.history.scrollRestoration = previousRestoration;
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState);
    };
    // Run once on mount to manage window scrollRestoration and listeners.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const currentRoute = window.location.pathname + window.location.search;
    if (prevPathnameRef.current !== null && prevPathnameRef.current !== pathname) {
      if (pendingRestoreRef.current?.type !== 'popstate' && !window.location.hash) {
        pendingRestoreRef.current = { type: 'forward', route: currentRoute };
      }
    }
    prevPathnameRef.current = pathname;
    activeRouteRef.current = currentRoute;
  }, [pathname]);

  useEffect(() => {
    const pending = pendingRestoreRef.current;
    if (!pending || isPageLoading) return;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (pendingRestoreRef.current !== pending) return;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const targetY =
          pending.type === 'popstate'
            ? Math.min(positionsRef.current[pending.route] ?? 0, maxScroll)
            : 0;
        window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
        pendingRestoreRef.current = null;
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [pathname, isPageLoading]);

  return null;
}
