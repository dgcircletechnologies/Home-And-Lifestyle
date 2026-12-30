'use client';

import { useEffect } from 'react';

type InlineStyle = { overflow: string; paddingRight: string; touchAction: string; position: string };
type Baseline = { html: InlineStyle; body: InlineStyle };

const activeLocks = new Set<symbol>();
let baseline: Baseline | null = null;

function readStyle(element: HTMLElement): InlineStyle {
  return {
    overflow: element.style.overflow,
    paddingRight: element.style.paddingRight,
    touchAction: element.style.touchAction,
    position: element.style.position,
  };
}

function restoreStyle(element: HTMLElement, style: InlineStyle) {
  element.style.overflow = style.overflow;
  element.style.paddingRight = style.paddingRight;
  element.style.touchAction = style.touchAction;
  element.style.position = style.position;
}

/** Each caller owns one idempotent release function. Only the last release restores the baseline. */
export function acquireBodyScrollLock(): () => void {
  if (typeof document === 'undefined') return () => undefined;
  const token = Symbol('body-scroll-lock');
  if (activeLocks.size === 0) {
    baseline = { html: readStyle(document.documentElement), body: readStyle(document.body) };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  activeLocks.add(token);
  return () => {
    if (!activeLocks.delete(token)) return;
    if (activeLocks.size !== 0 || !baseline) return;
    restoreStyle(document.documentElement, baseline.html);
    restoreStyle(document.body, baseline.body);
    baseline = null;
  };
}

export function resetAllScrollLocks() {
  if (typeof document === 'undefined') return;
  activeLocks.clear();
  if (baseline) {
    restoreStyle(document.documentElement, baseline.html);
    restoreStyle(document.body, baseline.body);
    baseline = null;
  }
  // A lock left by an older caller may already have been present when the first
  // owner acquired its token. The emergency path must clear that stale state too.
  for (const element of [document.documentElement, document.body]) {
    if (element.style.overflow === 'hidden') element.style.overflow = '';
    if (element.style.position === 'fixed') element.style.position = '';
    if (element.style.touchAction === 'none') element.style.touchAction = '';
  }
}

export function hasActiveScrollLocks() { return activeLocks.size > 0; }

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => locked ? acquireBodyScrollLock() : undefined, [locked]);
}

export function useMobileBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const media = window.matchMedia('(max-width: 767px)');
    let release: (() => void) | undefined;
    const update = () => {
      if (media.matches && !release) release = acquireBodyScrollLock();
      else if (!media.matches && release) { release(); release = undefined; }
    };
    update();
    media.addEventListener('change', update);
    return () => { media.removeEventListener('change', update); release?.(); };
  }, [locked]);
}

/** Mount inside a conditional overlay to pair its lifetime with a scroll lock. */
export function ScrollLock() {
  useBodyScrollLock(true);
  return <span hidden data-scroll-lock-owner="true" />;
}
