'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BrandedLoader } from './branded-loader';
import { usePageLoad } from './page-load-context';

const EXIT_DURATION_MS = 200;
const SETTLE_MS = 100;
const SAFETY_TIMEOUT_MS = 7000;

export function NavigationLoader() {
  const pathname = usePathname();
  const { isPageLoading } = usePageLoad();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pathnameCommitted, setPathnameCommitted] = useState(true);
  const mountedRef = useRef(false);
  const destinationPathnameRef = useRef<string | null>(null);
  const safetyRef = useRef<number | null>(null);
  const exitRef = useRef<number | null>(null);
  const enterRef = useRef<number | null>(null);
  const settleRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    destinationPathnameRef.current = null;
    if (safetyRef.current !== null) window.clearTimeout(safetyRef.current);
    if (enterRef.current !== null) window.cancelAnimationFrame(enterRef.current);
    if (exitRef.current !== null) window.clearTimeout(exitRef.current);
    if (settleRef.current !== null) window.clearTimeout(settleRef.current);
    safetyRef.current = exitRef.current = enterRef.current = settleRef.current = null;
    if (!mountedRef.current) return;
    setVisible(false);
    exitRef.current = window.setTimeout(() => {
      mountedRef.current = false;
      setMounted(false);
      exitRef.current = null;
    }, EXIT_DURATION_MS);
  }, []);

  useEffect(() => {
    setPathnameCommitted(true);
  }, [pathname]);

  useEffect(() => {
    if (!mountedRef.current || !pathnameCommitted || isPageLoading) {
      if (settleRef.current !== null) {
        window.clearTimeout(settleRef.current);
        settleRef.current = null;
      }
      return;
    }
    settleRef.current = window.setTimeout(() => {
      stop();
    }, SETTLE_MS);
    return () => {
      if (settleRef.current !== null) {
        window.clearTimeout(settleRef.current);
        settleRef.current = null;
      }
    };
  }, [isPageLoading, pathnameCommitted, stop]);

  useEffect(() => {
    const splashActive = () => Boolean(document.querySelector('#initial-splash'));

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target.toLowerCase() !== '_self')) return;
      let destination: URL;
      try { destination = new URL(anchor.href, window.location.href); } catch { return; }
      if (!['http:', 'https:'].includes(destination.protocol) || destination.origin !== window.location.origin) return;
      if (destination.pathname.startsWith('/admin') || window.location.pathname.startsWith('/admin')) return;

      const nextPathname = destination.pathname;
      // Never trigger full-screen loader for same-route query/hash updates (?sort=, ?filter=, ?page=, #hash)
      if (nextPathname === window.location.pathname || splashActive()) return;

      if (exitRef.current !== null) {
        window.clearTimeout(exitRef.current);
        exitRef.current = null;
      }
      if (settleRef.current !== null) {
        window.clearTimeout(settleRef.current);
        settleRef.current = null;
      }
      if (safetyRef.current !== null) {
        window.clearTimeout(safetyRef.current);
      }

      destinationPathnameRef.current = nextPathname;
      setPathnameCommitted(false);
      mountedRef.current = true;
      setMounted(true);
      enterRef.current = window.requestAnimationFrame(() => setVisible(true));
      safetyRef.current = window.setTimeout(stop, SAFETY_TIMEOUT_MS);
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', stop);
    window.addEventListener('pageshow', stop);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', stop);
      window.removeEventListener('pageshow', stop);
      stop();
    };
  }, [stop]);

  if (!mounted) return null;
  return (
    <div
      data-navigation-loader
      className={`fixed inset-0 z-[99999] bg-[#FAF6F1] transition-opacity duration-200 ease-out ${visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      <BrandedLoader fullScreen visible={mounted} lockScroll={visible} />
    </div>
  );
}
