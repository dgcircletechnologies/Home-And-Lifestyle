'use client';

import { useState } from 'react';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { rupees } from '../store/catalog';
import { StorePhoto } from '../store/storefront-ui';
import { ordersApi, type ReturnRequestDto, type ReturnReason, type ReturnStatus } from './orders-api';

const REASON_LABELS: Record<ReturnReason, string> = {
  DAMAGED_IN_TRANSIT: 'Damaged in transit',
  DEFECTIVE: 'Defective',
  WRONG_ITEM: 'Wrong item received',
  SIZE_OR_COLOR_MISMATCH: 'Size / color mismatch',
  NOT_AS_EXPECTED: 'Not as expected',
  OTHER: 'Other',
};

const STATUS_LABELS: Record<ReturnStatus, string> = {
  REQUESTED: 'Requested',
  APPROVED: 'Approved',
  PICKUP_SCHEDULED: 'Pickup Scheduled',
  ITEM_RECEIVED: 'Item Received',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

const STEPS: { key: ReturnStatus; label: string }[] = [
  { key: 'REQUESTED', label: 'Requested' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'PICKUP_SCHEDULED', label: 'Pickup Scheduled' },
  { key: 'ITEM_RECEIVED', label: 'Item Received' },
  { key: 'COMPLETED', label: 'Completed' },
];

const stepIndex = (status: ReturnStatus) => STEPS.findIndex(s => s.key === status);

const formatIst = (value: string) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));

export function ReturnStatusCard({
  ret,
  onCancelled,
}: {
  ret: ReturnRequestDto;
  onCancelled: () => Promise<void>;
}) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  const activeIdx = stepIndex(ret.status);
  const isTerminalNegative = ret.status === 'REJECTED' || ret.status === 'CANCELLED';

  const handleCancel = async () => {
    setCancelling(true);
    setError('');
    try {
      await ordersApi.cancelReturn(ret.id);
      await onCancelled();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel return request.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section
      aria-label={`Return ${ret.returnNumber}`}
      className="rounded-[17px] border border-[#E5D6C4] bg-[#FAF6F1] p-5 shadow-[0_9px_35px_rgba(40,30,30,0.04)] sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="store-kicker">Return request</p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#25221F] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
            {ret.returnNumber}
          </h3>
          <p className="mt-1 text-xs text-[#756b64]">
            Requested on {formatIst(ret.createdAt)} · {REASON_LABELS[ret.reason]} ·{' '}
            {ret.preferredResolution === 'REFUND' ? 'Refund' : 'Replacement'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span
            className="store-order-status"
            data-status={ret.status === 'COMPLETED' ? 'PAID' : isTerminalNegative ? 'FAILED' : 'NEW'}
          >
            {STATUS_LABELS[ret.status]}
          </span>
          <strong className="font-sans text-base font-bold text-[#25221F] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
            {rupees(ret.refundAmountPaise)}
          </strong>
        </div>
      </div>

      {isTerminalNegative ? (
        <div className="mt-5 rounded-xl border border-[#e3b7b2] bg-[#f9e5e2]/70 px-4 py-3 text-sm text-[#7f2a22]">
          <p className="font-semibold">
            {ret.status === 'REJECTED' ? 'Return request rejected' : 'Return request cancelled'}
          </p>
          {ret.adminNote && <p className="mt-1">{ret.adminNote}</p>}
        </div>
      ) : (
        <ol className="mt-6 grid gap-2 sm:grid-cols-5" aria-label="Return progress">
          {STEPS.map((step, idx) => {
            const reached = activeIdx >= idx;
            const current = activeIdx === idx;
            return (
              <li key={step.key} className="flex items-center gap-2.5 sm:flex-col sm:items-start">
                <div className="flex items-center gap-2 sm:w-full">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      reached
                        ? 'bg-[#8B5E3C] text-white'
                        : 'border border-[#D5BCA1] bg-white text-[#887D70]'
                    } ${current ? 'ring-4 ring-[#E5D6C4]' : ''}`}
                  >
                    {idx + 1}
                  </span>
                  {idx < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`hidden h-0.5 flex-1 sm:block ${
                        activeIdx > idx ? 'bg-[#8B5E3C]' : 'bg-[#E5D6C4]'
                      }`}
                    />
                  )}
                </div>
                <span
                  className={`text-xs font-semibold ${
                    reached ? 'text-[#25221F]' : 'text-[#887D70]'
                  }`}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {(ret.pickupDate || ret.refundReference || (!isTerminalNegative && ret.adminNote)) && (
        <div className="mt-5 grid gap-2 rounded-xl border border-[#E5D6C4] bg-white/80 p-3.5 text-sm text-[#4e4844] sm:grid-cols-2">
          {ret.pickupDate && (
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#887D70]">
                Scheduled Pickup
              </span>
              <strong className="font-sans tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
                {formatIst(ret.pickupDate)}
              </strong>
            </div>
          )}
          {ret.refundReference && (
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#887D70]">
                Refund Reference
              </span>
              <strong className="font-sans tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
                {ret.refundReference}
              </strong>
            </div>
          )}
          {!isTerminalNegative && ret.adminNote && (
            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#887D70]">
                Team Note
              </span>
              <p className="mt-0.5">{ret.adminNote}</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 space-y-2.5 border-t border-[#E5D6C4] pt-4">
        {ret.items.map(item => (
          <div key={item.id} className="flex items-center gap-3 text-sm">
            <div className="store-order-photo h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#E5D6C4]">
              <StorePhoto url={item.image?.url} alt={item.image?.altText || item.productName} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-[#25221F]">{item.productName}</p>
              <p className="text-xs text-[#756b64]">
                SKU {item.sku} · Qty {item.quantity}
              </p>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-[#a43e35]">
          {error}
        </p>
      )}

      {ret.status === 'REQUESTED' && (
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => void handleCancel()}
            disabled={cancelling}
            className="rounded-full border border-[#D5BCA1] bg-white px-4 py-2 text-xs font-semibold text-[#25221F] hover:bg-[#F4EFE6] disabled:opacity-50"
          >
            {cancelling ? 'Cancelling…' : 'Cancel Return Request'}
          </button>
        </div>
      )}
    </section>
  );
}

export function OrderReturnsSection({
  returns,
  onRefresh,
}: {
  returns: ReturnRequestDto[];
  onRefresh: () => Promise<void>;
}) {
  if (!returns.length) return null;
  return (
    <section className="mt-8 space-y-4" aria-label="Return requests">
      <h2 className="store-section-emphasis">
        <StoreItalicLastWord text="Return Requests" />
      </h2>
      <div className="space-y-4 pl-2 sm:pl-4">
        {returns.map(ret => (
          <ReturnStatusCard key={ret.id} ret={ret} onCancelled={onRefresh} />
        ))}
      </div>
    </section>
  );
}
