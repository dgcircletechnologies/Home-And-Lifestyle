'use client';

import { AlertTriangle, Check, CheckCircle2, Copy } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { StoreItalicLastWord } from './editorial-heading';
import { rupees } from '../features/store/catalog';

type PaymentOutcome = 'failed' | 'success';

async function copyToClipboard(value: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(value); return true; } catch { /* Try the fallback below. */ }
  }
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement('textarea');
  field.value = value;
  field.readOnly = true;
  field.setAttribute('aria-hidden', 'true');
  Object.assign(field.style, { position: 'fixed', left: '-9999px', opacity: '0', pointerEvents: 'none' });
  document.body.appendChild(field);
  field.select();
  let copied = false;
  try { copied = document.execCommand('copy'); } finally { field.remove(); previousFocus?.focus(); }
  return copied;
}

export function CopyValueButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (copiedTimer.current) clearTimeout(copiedTimer.current); }, []);
  const copyValue = async () => {
    if (!(await copyToClipboard(value))) return;
    setCopied(true);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 2000);
  };
  return <button type="button" aria-label={copied ? 'Copied' : `Copy ${label}`} title={copied ? 'Copied' : 'Copy'} onClick={() => void copyValue()} className="payment-copy-button inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#E5D6C4] bg-white text-[#6E655B] shadow-[0_1px_2px_rgba(37,34,31,0.06)] transition-colors hover:border-[#D5BCA1] hover:bg-[#FAF6F1] hover:text-[#25221F]">
    {copied ? <Check className="h-3.5 w-3.5 text-[#4A6343]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
  </button>;
}

export function PaymentStatusIcon({ status, focal = false }: { status: PaymentOutcome; focal?: boolean }) {
  if (!focal) {
    return status === 'failed'
      ? <AlertTriangle className="h-6 w-6 shrink-0 text-[#DC2626]" strokeWidth={2.2} aria-hidden="true" />
      : <CheckCircle2 className="h-6 w-6 shrink-0 text-[#16A34A]" strokeWidth={2.2} aria-hidden="true" />;
  }

  return (
    <span className={`payment-outcome-icon relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-full sm:h-20 sm:w-20 ${status === 'failed' ? 'border border-[#E5484D]/50 bg-[#FFF1F0]' : 'bg-[linear-gradient(135deg,#00E676_0%,#00C853_100%)] shadow-[0_12px_28px_rgba(0,200,83,0.34)]'}`} data-status={status} aria-hidden="true">
      {status === 'failed' ? (
        <AlertTriangle className="h-8 w-8 text-[#DC2626] sm:h-10 sm:w-10" strokeWidth={2.2} />
      ) : (
        <svg viewBox="0 0 24 24" fill="none" className="h-9 w-9 text-white sm:h-11 sm:w-11" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
          <path className="payment-check-draw" d="m5 12 4.5 4.5L19 7" />
        </svg>
      )}
    </span>
  );
}

export function PaymentStatusBanner({ status, title, description, className = '' }: { status: PaymentOutcome; title?: string; description?: ReactNode; className?: string }) {
  const success = status === 'success';
  return (
    <div role={success ? 'status' : 'alert'} className={`payment-status-banner flex min-w-0 items-start gap-3.5 rounded-xl border px-4 py-3.5 sm:items-center sm:px-5 sm:py-4 ${success ? 'border-[#86D99A] bg-[#E6F6EA]' : 'border-[#E5484D]/80 bg-[#FFF1F0]'} ${className}`}>
      <PaymentStatusIcon status={status} />
      <div className="min-w-0 flex-1">
        <strong className={`block text-[15px] font-semibold leading-snug sm:text-[16px] ${success ? 'text-[#14532D]' : 'text-[#25221F]'}`}>{title ?? (success ? 'Payment successful.' : 'Payment failed.')}</strong>
        {description && <p className={`mt-1 !mb-0 break-words text-[13.5px] leading-relaxed sm:text-[14px] ${success ? 'text-[#166534]/85' : 'text-[#5E564E]'}`}>{description}</p>}
      </div>
    </div>
  );
}

const CONFETTI_PIECES = [
  { kind: 'rect', left: '16%', top: '18%', color: '#00C853', tx: '-42px', ty: '54px', rot: '140deg', delay: '0ms', dur: '2300ms' },
  { kind: 'square', left: '22%', top: '12%', color: '#CBD5E1', tx: '-26px', ty: '68px', rot: '-120deg', delay: '80ms', dur: '2500ms' },
  { kind: 'star', left: '28%', top: '24%', color: '#00E676', tx: '-54px', ty: '32px', rot: '180deg', delay: '40ms', dur: '2200ms' },
  { kind: 'dot', left: '34%', top: '10%', color: '#4ADE80', tx: '-22px', ty: '48px', rot: '90deg', delay: '140ms', dur: '2400ms' },
  { kind: 'rect', left: '38%', top: '28%', color: '#9CA3AF', tx: '-64px', ty: '24px', rot: '-150deg', delay: '100ms', dur: '2600ms' },
  { kind: 'square', left: '43%', top: '14%', color: '#16A34A', tx: '-32px', ty: '38px', rot: '200deg', delay: '20ms', dur: '2250ms' },
  { kind: 'dot', left: '48%', top: '8%', color: '#00C853', tx: '-10px', ty: '28px', rot: '60deg', delay: '180ms', dur: '2350ms' },
  { kind: 'star', left: '53%', top: '10%', color: '#9CA3AF', tx: '16px', ty: '30px', rot: '-160deg', delay: '60ms', dur: '2450ms' },
  { kind: 'rect', left: '58%', top: '16%', color: '#00E676', tx: '38px', ty: '40px', rot: '130deg', delay: '120ms', dur: '2300ms' },
  { kind: 'square', left: '63%', top: '26%', color: '#4ADE80', tx: '58px', ty: '26px', rot: '-110deg', delay: '40ms', dur: '2550ms' },
  { kind: 'dot', left: '68%', top: '12%', color: '#CBD5E1', tx: '28px', ty: '52px', rot: '80deg', delay: '200ms', dur: '2400ms' },
  { kind: 'star', left: '74%', top: '22%', color: '#00C853', tx: '48px', ty: '36px', rot: '170deg', delay: '90ms', dur: '2200ms' },
  { kind: 'rect', left: '79%', top: '14%', color: '#16A34A', tx: '34px', ty: '64px', rot: '-140deg', delay: '160ms', dur: '2650ms' },
  { kind: 'square', left: '84%', top: '20%', color: '#9CA3AF', tx: '44px', ty: '58px', rot: '115deg', delay: '240ms', dur: '2500ms' },
  { kind: 'dot', left: '19%', top: '34%', color: '#00E676', tx: '-38px', ty: '46px', rot: '45deg', delay: '260ms', dur: '2400ms' },
  { kind: 'rect', left: '31%', top: '36%', color: '#4ADE80', tx: '-48px', ty: '52px', rot: '165deg', delay: '220ms', dur: '2700ms' },
  { kind: 'star', left: '69%', top: '36%', color: '#CBD5E1', tx: '46px', ty: '48px', rot: '-145deg', delay: '280ms', dur: '2550ms' },
  { kind: 'dot', left: '82%', top: '32%', color: '#16A34A', tx: '36px', ty: '44px', rot: '90deg', delay: '320ms', dur: '2450ms' },
] as const;

const STREAMER_RIBBONS = [
  { left: '18%', top: '0%', color: '#00C853', tx: '-14px', ty: '46px', rot: '-12deg', delay: '0ms', dur: '2600ms', d: 'M10 0 C2 16 18 30 8 46 C2 58 14 70 10 82' },
  { left: '34%', top: '0%', color: '#9CA3AF', tx: '-8px', ty: '40px', rot: '10deg', delay: '120ms', dur: '2500ms', d: 'M10 0 C18 14 2 28 12 44 C18 56 4 68 8 80' },
  { left: '64%', top: '0%', color: '#22C55E', tx: '10px', ty: '42px', rot: '-10deg', delay: '80ms', dur: '2700ms', d: 'M10 0 C2 15 18 29 9 45 C3 58 16 69 11 82' },
  { left: '80%', top: '0%', color: '#CBD5E1', tx: '14px', ty: '48px', rot: '14deg', delay: '180ms', dur: '2550ms', d: 'M10 0 C17 16 3 30 11 46 C17 58 5 70 9 82' },
] as const;

function PaymentCelebrationBurst() {
  return (
    <div className="payment-celebration pointer-events-none absolute inset-x-0 top-0 z-0 h-[45%] overflow-hidden" aria-hidden="true">
      {STREAMER_RIBBONS.map((ribbon, index) => (
        <svg
          key={`ribbon-${index}`}
          viewBox="0 0 20 84"
          fill="none"
          className="payment-streamer-ribbon absolute h-20 w-5"
          style={{
            left: ribbon.left,
            top: ribbon.top,
            color: ribbon.color,
            '--tx': ribbon.tx,
            '--ty': ribbon.ty,
            '--rot': ribbon.rot,
            '--delay': ribbon.delay,
            '--dur': ribbon.dur,
          } as React.CSSProperties}
        >
          <path d={ribbon.d} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ))}
      {CONFETTI_PIECES.map((piece, index) => (
        <span
          key={`confetti-${index}`}
          className="payment-confetti-piece absolute"
          style={{
            left: piece.left,
            top: piece.top,
            color: piece.color,
            '--tx': piece.tx,
            '--ty': piece.ty,
            '--rot': piece.rot,
            '--delay': piece.delay,
            '--dur': piece.dur,
          } as React.CSSProperties}
        >
          {piece.kind === 'star' ? (
            <svg viewBox="0 0 12 12" fill="currentColor" className="h-3 w-3">
              <path d="M6 0 7.4 4.6 12 6 7.4 7.4 6 12 4.6 7.4 0 6 4.6 4.6Z" />
            </svg>
          ) : piece.kind === 'dot' ? (
            <span className="block h-1.5 w-1.5 rounded-full bg-current" />
          ) : piece.kind === 'square' ? (
            <span className="block h-2 w-2 rounded-[2px] bg-current" />
          ) : (
            <span className="block h-2.5 w-1.5 rounded-[1.5px] bg-current" />
          )}
        </span>
      ))}
    </div>
  );
}

export function PaymentOutcomeCard({ status, orderNumber, amountPaise, paymentId, failureReason, actions }: {
  status: PaymentOutcome;
  orderNumber: string;
  amountPaise: number;
  paymentId?: string | null;
  failureReason?: string | null;
  actions: ReactNode;
}) {
  const success = status === 'success';
  return (
    <section role={success ? 'status' : 'alert'} className="payment-outcome-card relative mx-auto my-6 w-full max-w-xl min-w-0 overflow-hidden rounded-2xl border border-[#E5D6C4] bg-white p-6 text-center shadow-[0_12px_40px_rgba(37,34,31,0.08)] sm:my-8 sm:p-10">
      {success && <PaymentCelebrationBurst />}
      <div className="relative z-10">
        <PaymentStatusIcon status={status} focal />
        <h1 className="store-editorial-title !mb-0 !mt-5 !text-[36px] !leading-[1.05] text-[#25221F] sm:!text-[46px]">
          <StoreItalicLastWord text={success ? 'Payment Successful.' : 'Payment Failed.'} />
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-[#5E564E] sm:text-[15px]">
          {success ? 'Your payment is confirmed and your order is being prepared.' : 'Your payment could not be completed. Review your order for next steps.'}
        </p>
        <dl className="mt-6 grid gap-3 rounded-xl bg-[#FAF6F1] px-4 py-4 text-left font-sans text-[14px] tabular-nums lining-nums sm:px-5">
          <div className="flex min-w-0 items-center justify-between gap-4 py-1.5" data-payment-summary-row="order"><dt className="m-0 shrink-0 text-[14px] leading-none text-[#6E655B]">Order ID</dt><dd className="m-0 flex min-w-0 items-center justify-end gap-2 leading-none"><span className="min-w-0 truncate font-sans text-[14px] font-medium leading-none text-[#25221F] tabular-nums lining-nums sm:text-[15px]" title={orderNumber}>{orderNumber}</span><CopyValueButton label="Order ID" value={orderNumber}/></dd></div>
          <div className="flex min-w-0 items-center justify-between gap-4 py-1.5" data-payment-summary-row="amount"><dt className="m-0 shrink-0 text-[14px] leading-none text-[#6E655B]">{success ? 'Amount paid' : 'Amount payable'}</dt><dd className="m-0 flex min-w-0 items-center justify-end gap-2 leading-none"><span className="min-w-0 truncate font-sans text-[14px] font-medium leading-none text-[#25221F] tabular-nums lining-nums sm:text-[15px]">{rupees(amountPaise)}</span></dd></div>
          {success && paymentId && <div className="flex min-w-0 items-center justify-between gap-4 py-1.5" data-payment-summary-row="payment"><dt className="m-0 shrink-0 text-[14px] leading-none text-[#6E655B]">Payment ID</dt><dd className="m-0 flex min-w-0 items-center justify-end gap-2 leading-none"><span className="min-w-0 truncate font-sans text-[14px] font-medium leading-none text-[#25221F] tabular-nums lining-nums sm:text-[15px]" title={paymentId}>{paymentId}</span><CopyValueButton label="Payment ID" value={paymentId}/></dd></div>}
          {!success && failureReason && <div className="flex min-w-0 items-center justify-between gap-4 py-1.5" data-payment-summary-row="reason"><dt className="m-0 shrink-0 text-[14px] leading-none text-[#6E655B]">Reason</dt><dd className="m-0 min-w-0 break-words text-right text-[14px] leading-snug text-[#25221F]">{failureReason}</dd></div>}
        </dl>
        <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">{actions}</div>
      </div>
    </section>
  );
}
