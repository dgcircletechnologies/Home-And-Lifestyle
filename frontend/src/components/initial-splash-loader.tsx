'use client';

import { useEffect, useState } from 'react';
import { BrandedLoader } from './branded-loader';

const SESSION_KEY = 'hl_initial_load_done';

export function InitialSplashLoader() {
  const [phase, setPhase] = useState<'active' | 'leaving' | 'done'>('active');

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === '1') {
        setPhase('done');
        return;
      }
    } catch { /* Storage can be unavailable in private browsing. */ }

    let ready = document.readyState === 'complete';
    let minimumElapsed = false;
    let leaving = false;
    let exitTimer: number | undefined;
    const finish = () => {
      if (leaving || !ready || !minimumElapsed) return;
      leaving = true;
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* Continue without persistence. */ }
      setPhase('leaving');
      exitTimer = window.setTimeout(() => {
        document.documentElement.dataset.hlSplashSeen = 'true';
        setPhase('done');
      }, 350);
    };
    const onReady = () => { ready = true; finish(); };
    window.addEventListener('load', onReady);
    const minimumTimer = window.setTimeout(() => { minimumElapsed = true; finish(); }, 400);
    const safetyTimer = window.setTimeout(() => { ready = true; minimumElapsed = true; finish(); }, 3500);
    return () => {
      window.removeEventListener('load', onReady);
      window.clearTimeout(minimumTimer);
      window.clearTimeout(safetyTimer);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, []);

  if (phase === 'done') return null;
  return <div id="initial-splash" className={phase === 'leaving' ? 'is-leaving' : ''} style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#FAF6F1' }}><BrandedLoader /></div>;
}
