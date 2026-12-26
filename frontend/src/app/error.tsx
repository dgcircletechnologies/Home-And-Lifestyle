'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-[#FAF6F1] px-4 py-14">
      <div className="w-full max-w-lg rounded-3xl border border-[#E5D6C4] bg-white p-8 text-center shadow-[0_12px_40px_rgba(37,34,31,0.07)] sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F3D1CE] bg-[#FFF1F0]"><AlertTriangle size={26} className="text-[#E5484D]" aria-hidden="true" /></div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C]">Unexpected error</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-[#25221F] sm:text-[46px]">Something Went <em className="text-[#8B5E3C]">Wrong</em></h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#625A52]">Something interrupted this page. Your cart and account are safe. Please try again or head back home.</p>
        {error.digest && <p className="mt-4 inline-block rounded-full bg-[#F4EFE6] px-3 py-1 text-xs text-[#625A52]">Reference: {error.digest}</p>}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn-primary-gradient flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 font-semibold"><RefreshCw size={17} aria-hidden="true" />Try Again</button>
          <Link href="/" className="flex min-h-12 flex-1 items-center justify-center rounded-full border border-[#D5BCA1] bg-[#F4EFE6] px-5 font-semibold text-[#25221F] transition-colors hover:bg-[#E5D6C4]">Go to Home</Link>
        </div>
        <div className="mt-7 flex items-center justify-center gap-5 border-t border-[#E5D6C4] pt-5 text-sm text-[#8B5E3C]"><Link href="/shop" className="underline-offset-4 hover:underline">Shop All</Link><Link href="/contact" className="underline-offset-4 hover:underline">Contact Support</Link></div>
      </div>
    </section>
  );
}
