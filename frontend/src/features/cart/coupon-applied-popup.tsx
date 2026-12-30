'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { rupees } from '../store/catalog';
import { useBodyScrollLock } from '../../lib/scroll-lock';

export type AppliedCoupon = { code: string; savingsPaise: number; description?: string };

export function CouponAppliedPopup({ coupon, onClose }: { coupon: AppliedCoupon; onClose: () => void }) {
  const [visible, setVisible] = useState(false);
  const closing = useRef(false);
  const remaining = useRef(3500);
  const started = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  useBodyScrollLock(visible);

  const pause = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
      remaining.current = Math.max(0, remaining.current - (Date.now() - started.current));
    }
  }, []);
  const finish = useCallback(() => {
    returnFocus.current?.focus({ preventScroll: true });
    onClose();
  }, [onClose]);
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    pause();
    setVisible(false);
    exitTimer.current = setTimeout(finish, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
  }, [finish, pause]);
  const resume = useCallback(() => {
    if (closing.current || timer.current) return;
    started.current = Date.now();
    timer.current = setTimeout(close, remaining.current);
  }, [close]);

  useEffect(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => setVisible(true));
    resume();
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
    };
    document.addEventListener('keydown', escape);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', escape);
      if (timer.current) { clearTimeout(timer.current); timer.current = null; }
      if (exitTimer.current) { clearTimeout(exitTimer.current); exitTimer.current = null; }
    };
  }, [close, resume]);

  return createPortal(<div className={`coupon-applied-backdrop fixed inset-0 z-[110] flex items-center justify-center bg-[#25221F]/35 p-4 backdrop-blur-[2px] ${visible ? 'is-visible' : 'pointer-events-none'}`}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div role="dialog" aria-modal="true" aria-label="Coupon applied" data-popup-blocking="true"
      onMouseEnter={pause} onMouseLeave={resume} onFocusCapture={pause}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) resume(); }}
      className={`coupon-applied-card relative mx-4 flex w-full max-w-[330px] flex-col items-center overflow-hidden rounded-3xl border border-[#AAA093]/35 bg-[#F4EFE6] px-6 pb-6 pt-8 text-center shadow-[0_24px_60px_rgba(37,34,31,0.22)] sm:max-w-[370px] ${visible ? 'is-visible' : ''}`}>
      <button type="button" aria-label="Close coupon confirmation" onClick={close}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border-0 bg-transparent text-[#25221F] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5E3C]"><X size={18} aria-hidden="true" /></button>
      <div className="coupon-applied-burst relative mx-auto h-14 w-14" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => <i key={index} className="coupon-applied-fleck" style={{ '--fleck-angle': `${index * 45}deg`, '--fleck-color': ['#00E676', '#D5BCA1', '#4ADE80', '#00C853'][index % 4] } as CSSProperties} />)}
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#00E676_0%,#00C853_100%)] shadow-[0_12px_28px_rgba(0,200,83,0.34)]">
          <svg className="coupon-applied-check h-7 w-7" viewBox="0 0 28 28" fill="none"><path d="M6 14.5l5.2 5.2L22 8.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#887D70]">Coupon applied</p>
      <h2 className="mt-1.5 flex w-full flex-wrap items-baseline justify-center gap-x-2 font-serif text-[30px] font-semibold leading-[1.15] text-[#25221F] sm:text-[34px]"><span>You <em className="store-heading-emphasis">saved</em></span><span className="font-sans text-[28px] font-semibold tracking-tight text-[#8B5E3C] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums] sm:text-[32px]">{rupees(coupon.savingsPaise)}</span></h2>
      <div className="mt-3 inline-flex max-w-full items-center justify-center gap-1.5 break-all rounded-full border border-dashed border-[#8B5E3C] bg-[#E5D6C4] px-4 py-1.5 text-sm font-bold tracking-[0.06em] text-[#25221F]">{coupon.code}</div>
      {coupon.description && <p className="mt-2 text-xs text-[#887D70]">{coupon.description}</p>}
      <button type="button" onClick={close} className="btn-primary-gradient mt-5 w-full rounded-full py-2.5 text-sm font-semibold">Awesome!</button>
    </div>
  </div>, document.body);
}
