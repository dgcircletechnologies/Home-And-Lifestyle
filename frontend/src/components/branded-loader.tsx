'use client';

import { useEffect, useState } from 'react';
import { BotanicalLeafSvg } from './storefront-ambient-backdrop';
import { useStoreConfig } from '../features/store/use-store-config';

const QUOTES = [
  'Thoughtfully curated pieces for everyday living.',
  'Warm textures, quiet light, and timeless craft.',
  'Designing spaces that feel unmistakably yours.',
] as const;

export function BrandedLoader({ visible }: { visible: boolean }) {
  const store = useStoreConfig();
  const [dismissed, setDismissed] = useState(!visible);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  useEffect(() => {
    if (visible || dismissed) return;
    const timer = window.setTimeout(() => setDismissed(true), 380);
    return () => window.clearTimeout(timer);
  }, [dismissed, visible]);

  useEffect(() => {
    if (!visible) return;
    const interval = window.setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 2600);
    return () => window.clearInterval(interval);
  }, [visible]);

  if (!visible && dismissed) return null;

  const brand = store?.storeName?.trim() || 'Home & Lifestyle';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${brand}`}
      className={`branded-loader fixed inset-0 z-[9999] flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden bg-[#FFF8EF] px-6 text-center transition-[opacity,transform] duration-[380ms] ease-out ${
        visible ? 'scale-100 opacity-100' : 'pointer-events-none scale-[1.02] opacity-0'
      }`}
    >
      {/* Layered drifting pastel blobs */}
      <div
        aria-hidden="true"
        className="branded-blob-1 pointer-events-none absolute -left-20 -top-16 h-80 w-80 rounded-full bg-[#F4DCC5]/55 blur-3xl sm:h-[420px] sm:w-[420px]"
      />
      <div
        aria-hidden="true"
        className="branded-blob-2 pointer-events-none absolute -bottom-20 -right-16 h-80 w-80 rounded-full bg-[#D7E5D1]/55 blur-3xl sm:h-[440px] sm:w-[440px]"
      />
      <div
        aria-hidden="true"
        className="branded-blob-3 pointer-events-none absolute left-[52%] top-[36%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8DFA5]/35 blur-3xl sm:h-80 sm:w-80"
      />

      {/* Corner botanical accents */}
      <BotanicalLeafSvg className="pointer-events-none absolute -left-10 -top-6 h-56 w-44 rotate-12 text-[#354B3D] opacity-[0.08] sm:h-72 sm:w-56" />
      <BotanicalLeafSvg className="pointer-events-none absolute -right-10 -bottom-6 h-56 w-44 -scale-x-100 -rotate-12 text-[#354B3D] opacity-[0.08] sm:h-72 sm:w-56" />

      <div className="relative z-10 flex flex-col items-center">
        {/* True 1:1 Circular Halo-framed logo + counter-rotating dual rings */}
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 112 112"
            className="branded-loader-arc-outer absolute inset-0 h-28 w-28"
            aria-hidden="true"
          >
            <circle
              cx="56"
              cy="56"
              r="52"
              fill="none"
              stroke="#354B3D"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="82 246"
            />
          </svg>
          <svg
            viewBox="0 0 96 96"
            className="branded-loader-arc-inner absolute h-24 w-24"
            aria-hidden="true"
          >
            <circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="#E9BFA8"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="46 34 22 174"
            />
          </svg>
          <div className="branded-loader-pulse flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#E9BFA8]/50 bg-[#F4DCC5]/60">
            <div className="flex h-10 w-10 aspect-square shrink-0 items-center justify-center">
              <BotanicalLeafSvg className="h-full w-full object-contain text-[#354B3D]" />
            </div>
          </div>
        </div>

        {/* Masked upward rise brand name */}
        <div className="mt-6 overflow-hidden">
          <p className="branded-loader-title font-[family-name:var(--font-display)] text-[30px] font-normal leading-tight tracking-wide text-[#354B3D] sm:text-[34px]">
            {brand}
          </p>
        </div>

        {/* Staggered & crossfading editorial décor quote */}
        <div className="branded-loader-quote-wrap mt-2.5 grid min-h-[48px] w-full max-w-[300px] place-items-center">
          {QUOTES.map((quote, index) => (
            <p
              key={quote}
              aria-hidden={index !== quoteIndex}
              className={`col-start-1 row-start-1 font-[family-name:var(--font-display)] text-[15px] italic leading-relaxed text-[#354B3D]/80 transition-opacity duration-500 ease-out sm:text-[16px] ${
                index === quoteIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {quote}
            </p>
          ))}
        </div>

        {/* Shimmering Mint & Forest-Green pill progress track */}
        <div
          aria-hidden="true"
          className="relative mt-6 h-1 w-[140px] overflow-hidden rounded-full bg-[#D7E5D1]"
        >
          <div className="branded-loader-shimmer absolute inset-y-0 left-0 w-14 rounded-full bg-gradient-to-r from-[#354B3D] via-[#354B3D] to-[#E8DFA5]" />
        </div>
      </div>
    </div>
  );
}
