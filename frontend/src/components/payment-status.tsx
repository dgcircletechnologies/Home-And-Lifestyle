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
      : <CheckCircle2 className="h-6 w-6 shrink-0 text-[#4A6343]" strokeWidth={2.2} aria-hidden="true" />;
  }

  return (
    <span className={`payment-outcome-icon relative mx-auto flex h-16 w-16 items-center justify-center rounded-full sm:h-20 sm:w-20 ${status === 'failed' ? 'border border-[#E5484D]/50 bg-[#FFF1F0]' : 'bg-gradient-to-br from-[#7C8F74] to-[#5E7157] shadow-[0_10px_24px_rgba(94,113,87,0.28)]'}`} data-status={status} aria-hidden="true">
      {status === 'failed' ? (
        <AlertTriangle className="h-8 w-8 text-[#DC2626] sm:h-10 sm:w-10" strokeWidth={2.2} />
      ) : (
        <svg viewBox="0 0 24 24" fill="none" className="h-9 w-9 text-white sm:h-11 sm:w-11" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path className="payment-check-draw" d="m5 12 4.5 4.5L19 7" />
        </svg>
      )}
    </span>
  );
}

export function PaymentStatusBanner({ status, title, description, className = '' }: { status: PaymentOutcome; title?: string; description?: ReactNode; className?: string }) {
  const success = status === 'success';
  return (
    <div role={success ? 'status' : 'alert'} className={`payment-status-banner flex min-w-0 items-start gap-3.5 rounded-xl border px-4 py-3.5 sm:items-center sm:px-5 sm:py-4 ${success ? 'border-[#7C8F74]/75 bg-[#F2F6F0]' : 'border-[#E5484D]/80 bg-[#FFF1F0]'} ${className}`}>
      <PaymentStatusIcon status={status} />
      <div className="min-w-0 flex-1">
        <strong className="block text-[15px] font-semibold leading-snug text-[#25221F] sm:text-[16px]">{title ?? (success ? 'Payment successful.' : 'Payment failed.')}</strong>
        {description && <p className="mt-1 !mb-0 break-words text-[13.5px] leading-relaxed text-[#5E564E] sm:text-[14px]">{description}</p>}
      </div>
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
    <section role={success ? 'status' : 'alert'} className="payment-outcome-card mx-auto my-6 w-full max-w-xl min-w-0 rounded-2xl border border-[#E5D6C4] bg-white p-6 text-center shadow-[0_12px_40px_rgba(37,34,31,0.08)] sm:my-8 sm:p-10">
      <PaymentStatusIcon status={status} focal />
      <h1 className="store-editorial-title !mb-0 !mt-5 !text-[36px] !leading-[1.05] text-[#25221F] sm:!text-[46px]">
        <StoreItalicLastWord text={success ? 'Payment successful.' : 'Payment failed.'} />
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
    </section>
  );
}
