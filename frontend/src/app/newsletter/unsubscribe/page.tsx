'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { api, ApiError } from '../../../lib/api';

type UnsubscribeState =
  | { status: 'loading' }
  | { status: 'success'; email: string }
  | { status: 'error'; message: string };

function UnsubscribeContent() {
  const params = useSearchParams();
  const token = params.get('token')?.trim() ?? '';
  const [state, setState] = useState<UnsubscribeState>(() =>
    token ? { status: 'loading' } : { status: 'error', message: 'Missing unsubscribe token.' },
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    api<{ unsubscribed: boolean; email: string }>(
      `newsletter/unsubscribe?token=${encodeURIComponent(token)}`,
    )
      .then((res) => {
        if (!active) return;
        setState({ status: 'success', email: res.email });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          status: 'error',
          message:
            err instanceof ApiError
              ? err.message
              : 'This unsubscribe link is invalid or has already expired.',
        });
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-[640px] items-center justify-center px-4 py-16">
      <div className="w-full rounded-2xl border border-store-charcoal/15 bg-white p-8 text-center shadow-[0_14px_40px_-14px_rgba(170,160,147,0.12)] sm:p-10">
        {state.status === 'loading' ? (
          <div className="flex flex-col items-center gap-3 py-4" role="status">
            <Loader2 size={28} className="animate-spin text-store-charcoal" aria-hidden="true" />
            <p className="font-sans text-[15px] font-medium text-store-grey">
              Updating your newsletter preferences…
            </p>
          </div>
        ) : state.status === 'success' ? (
          <>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-store-beige text-store-charcoal">
              <CheckCircle2 size={24} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <p className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-store-charcoal">
              THE STUDIO NOTE
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight text-store-charcoal">
              You&apos;ve been unsubscribed.
            </h1>
            <p className="mt-3 font-sans text-[15px] leading-relaxed text-store-grey">
              <span className="font-semibold text-store-charcoal">{state.email}</span> will no longer
              receive newsletter updates from us. You can re-subscribe anytime from our homepage.
            </p>
            <div className="mt-7">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-store-caramel px-7 py-3 font-sans text-[14px] font-bold text-store-ivory transition-colors hover:bg-store-caramel-hover"
              >
                <span>Back to Store</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-store-beige text-store-charcoal">
              <AlertCircle size={24} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight text-store-charcoal">
              Unable to unsubscribe
            </h1>
            <p className="mt-3 font-sans text-[15px] leading-relaxed text-store-grey">
              {state.message}
            </p>
            <div className="mt-7">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-store-caramel px-7 py-3 font-sans text-[14px] font-bold text-store-ivory transition-colors hover:bg-store-caramel-hover"
              >
                <span>Return Home</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function NewsletterUnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-[640px] items-center justify-center px-4 py-16 text-sm text-store-grey">
          Loading…
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}
