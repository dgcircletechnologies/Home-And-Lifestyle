'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BrandedLoader } from './branded-loader';

const SHOW_DELAY_MS = 250;
const EXIT_DURATION_MS = 200;
const SAFETY_TIMEOUT_MS = 12000;

export function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const route = `${pathname}?${searchParams.toString()}`;
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const mountedRef = useRef(false);
  const destinationRef = useRef<string | null>(null);
  const delayRef = useRef<number | null>(null);
  const safetyRef = useRef<number | null>(null);
  const exitRef = useRef<number | null>(null);
  const enterRef = useRef<number | null>(null);
  const observerRef = useRef<MutationObserver | null>(null);

  const stop = useCallback(() => {
    destinationRef.current = null;
    if (delayRef.current !== null) window.clearTimeout(delayRef.current);
    if (safetyRef.current !== null) window.clearTimeout(safetyRef.current);
    if (enterRef.current !== null) window.cancelAnimationFrame(enterRef.current);
    if (exitRef.current !== null) window.clearTimeout(exitRef.current);
    observerRef.current?.disconnect();
    delayRef.current = safetyRef.current = exitRef.current = enterRef.current = null;
    observerRef.current = null;
    if (!mountedRef.current) return;
    setVisible(false);
    exitRef.current = window.setTimeout(() => {
      mountedRef.current = false;
      setMounted(false);
      exitRef.current = null;
    }, EXIT_DURATION_MS);
  }, []);

  useEffect(() => {
    stop();
  }, [route, stop]);

  useEffect(() => {
    const otherLoaderActive = () => Array.from(document.querySelectorAll('.branded-loader[data-popup-blocking="true"]'))
      .some(node => !node.closest('[data-navigation-loader]'));

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target.toLowerCase() !== '_self')) return;
      let destination: URL;
      try { destination = new URL(anchor.href, window.location.href); } catch { return; }
      if (!['http:', 'https:'].includes(destination.protocol) || destination.origin !== window.location.origin) return;
      if (destination.pathname.startsWith('/admin') || window.location.pathname.startsWith('/admin')) return;
      const nextRoute = destination.pathname + destination.search;
      if (nextRoute === window.location.pathname + window.location.search || otherLoaderActive()) return;

      stop();
      destinationRef.current = nextRoute;
      observerRef.current = new MutationObserver(() => {
        if (destinationRef.current && otherLoaderActive()) stop();
      });
      observerRef.current.observe(document.body, { childList: true, subtree: true });
      delayRef.current = window.setTimeout(() => {
        if (destinationRef.current !== nextRoute || otherLoaderActive()) return;
        mountedRef.current = true;
        setMounted(true);
        enterRef.current = window.requestAnimationFrame(() => setVisible(true));
      }, SHOW_DELAY_MS);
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
  return <div data-navigation-loader className={`fixed inset-0 z-[9999] bg-[#F4EFE6] transition-opacity duration-200 ease-out ${visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}>
    <BrandedLoader visible />
  </div>;
}
