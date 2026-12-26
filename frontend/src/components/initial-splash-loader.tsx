'use client';

import { useEffect, useRef, useState } from 'react';
import { BrandedLoader } from './branded-loader';
import { usePageLoad } from './page-load-context';

const SESSION_KEY = 'hl_initial_load_done';

export function InitialSplashLoader() {
  const { isPageLoading } = usePageLoad();
  const [phase, setPhase] = useState<'active' | 'leaving' | 'done'>('active');
  const [docAndMinReady, setDocAndMinReady] = useState(false);
  const leavingRef = useRef(false);
  const exitTimerRef = useRef<number | undefined>(undefined);
  const settleTimerRef = useRef<number | undefined>(undefined);
  const safetyTriggeredRef = useRef(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === '1') {
        setPhase('done');
        return;
      }
    } catch { /* Storage can be unavailable in private browsing. */ }

    let ready = document.readyState === 'complete';
    let minimumElapsed = false;
    const maybeMarkReady = () => {
      if (ready && minimumElapsed) setDocAndMinReady(true);
    };
    const onReady = () => { ready = true; maybeMarkReady(); };
    window.addEventListener('load', onReady);
    const minimumTimer = window.setTimeout(() => { minimumElapsed = true; maybeMarkReady(); }, 400);
    const safetyTimer = window.setTimeout(() => {
      safetyTriggeredRef.current = true;
      setDocAndMinReady(true);
    }, 6500);
    return () => {
      window.removeEventListener('load', onReady);
      window.clearTimeout(minimumTimer);
      window.clearTimeout(safetyTimer);
      if (exitTimerRef.current !== undefined) window.clearTimeout(exitTimerRef.current);
      if (settleTimerRef.current !== undefined) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'active' || leavingRef.current || !docAndMinReady) return;
    if (isPageLoading && !safetyTriggeredRef.current) return;

    const startLeave = () => {
      if (leavingRef.current) return;
      leavingRef.current = true;
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* Continue without persistence. */ }
      setPhase('leaving');
      exitTimerRef.current = window.setTimeout(() => {
        document.documentElement.dataset.hlSplashSeen = 'true';
        setPhase('done');
      }, 350);
    };

    if (safetyTriggeredRef.current) {
      startLeave();
      return;
    }

    // Brief settle tick so back-to-back page loader transitions never flicker.
    settleTimerRef.current = window.setTimeout(startLeave, 100);
    return () => {
      if (settleTimerRef.current !== undefined) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = undefined;
      }
    };
  }, [docAndMinReady, isPageLoading, phase]);

  if (phase === 'done') return null;
  return (
    <div
      id="initial-splash"
      className={phase === 'leaving' ? 'is-leaving' : ''}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        width: '100vw',
        height: '100dvh',
        minHeight: '100vh',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        background: '#FAF6F1',
      }}
    >
      <BrandedLoader fullScreen lockScroll={phase === 'active'} />
    </div>
  );
}
