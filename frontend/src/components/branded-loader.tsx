'use client';

import { useEffect, useState } from 'react';
import { BotanicalLeafSvg } from './storefront-ambient-backdrop';
import { useStoreConfig } from '../features/store/use-store-config';
import { FALLBACK_LOADING_IMAGES, readCachedArrivalImages } from '../features/store/loading-arrivals-cache';

const QUOTES = [
  'Thoughtfully curated pieces for everyday living.',
  'Warm textures, quiet light, and timeless craft.',
  'Designing spaces that feel unmistakably yours.',
] as const;

const BUBBLE_CONFIG = [
  {
    wrapperClass: 'branded-bubble-1 left-2 top-3 sm:left-3 sm:top-2',
    sizeClass: 'h-[68px] w-[68px] sm:h-[90px] sm:w-[90px] md:h-[112px] md:w-[112px]',
    haloClass: 'bg-store-beige/85',
    alt: 'New arrival home decor accent',
  },
  {
    wrapperClass: 'branded-bubble-2 right-1 top-8 sm:right-2 sm:top-7',
    sizeClass: 'h-[72px] w-[72px] sm:h-[94px] sm:w-[94px] md:h-[118px] md:w-[118px]',
    haloClass: 'bg-store-sand/85',
    alt: 'New arrival lighting and craft piece',
  },
  {
    wrapperClass: 'branded-bubble-3 bottom-2 left-1/2 -translate-x-1/2 sm:bottom-1',
    sizeClass: 'h-[66px] w-[66px] sm:h-[86px] sm:w-[86px] md:h-[108px] md:w-[108px]',
    haloClass: 'bg-store-sand/85',
    alt: 'New arrival stoneware and table accent',
  },
] as const;

let activeFullScreenLocks = 0;
let savedHtmlOverflow = '';
let savedBodyOverflow = '';

export function BrandedLoader({
  visible = true,
  fullScreen = false,
  lockScroll = true,
}: {
  visible?: boolean;
  fullScreen?: boolean;
  lockScroll?: boolean;
} = {}) {
  const store = useStoreConfig();
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [images, setImages] = useState<[string, string, string]>(() => [...FALLBACK_LOADING_IMAGES]);

  useEffect(() => {
    if (!fullScreen || !visible || !lockScroll) return;
    const html = document.documentElement;
    const body = document.body;
    if (activeFullScreenLocks === 0) {
      savedHtmlOverflow = html.style.overflow;
      savedBodyOverflow = body.style.overflow;
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
    }
    activeFullScreenLocks += 1;
    return () => {
      activeFullScreenLocks = Math.max(0, activeFullScreenLocks - 1);
      if (activeFullScreenLocks === 0) {
        html.style.overflow = savedHtmlOverflow;
        body.style.overflow = savedBodyOverflow;
      }
    };
  }, [fullScreen, lockScroll, visible]);

  useEffect(() => {
    let active = true;
    const rafId = window.requestAnimationFrame(() => {
      if (!active) return;
      const cached = readCachedArrivalImages();
      if (
        cached[0] !== FALLBACK_LOADING_IMAGES[0] ||
        cached[1] !== FALLBACK_LOADING_IMAGES[1] ||
        cached[2] !== FALLBACK_LOADING_IMAGES[2]
      ) {
        setImages(cached);
      }
    });
    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const interval = window.setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 2600);
    return () => window.clearInterval(interval);
  }, [visible]);

  if (!visible) return null;

  const brand = store?.storeName?.trim() || 'Home & Lifestyle';

  const handleImageError = (index: 0 | 1 | 2) => {
    setImages((prev) => {
      if (prev[index] === FALLBACK_LOADING_IMAGES[index]) return prev;
      const next: [string, string, string] = [...prev] as [string, string, string];
      next[index] = FALLBACK_LOADING_IMAGES[index];
      return next;
    });
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${brand}`}
      data-popup-blocking="true"
      className={
        fullScreen
          ? 'branded-loader fixed inset-0 top-0 right-0 bottom-0 left-0 w-screen h-[100dvh] min-h-screen z-[99999] bg-[#FAF6F1] flex flex-col items-center justify-center overflow-hidden m-0 p-0 pointer-events-auto text-center'
          : 'branded-loader relative flex w-full flex-col items-center justify-center overflow-hidden px-6 py-8 text-center'
      }
    >
      {/* Subtle drifting ambient blobs */}
      <div
        aria-hidden="true"
        className="branded-blob-1 pointer-events-none absolute -left-20 -top-16 h-72 w-72 rounded-full bg-store-beige/45 blur-3xl sm:h-[400px] sm:w-[400px]"
      />
      <div
        aria-hidden="true"
        className="branded-blob-2 pointer-events-none absolute -bottom-20 -right-16 h-72 w-72 rounded-full bg-store-beige/45 blur-3xl sm:h-[420px] sm:w-[420px]"
      />

      {/* Corner botanical accents */}
      <span className="pointer-events-none absolute -left-2 -top-6 h-56 w-44 rotate-12 text-store-taupe opacity-[0.12] sm:h-72 sm:w-56"><BotanicalLeafSvg /></span>
      <span className="pointer-events-none absolute -right-2 -bottom-6 h-56 w-44 -scale-x-100 -rotate-12 text-store-taupe opacity-[0.12] sm:h-72 sm:w-56"><BotanicalLeafSvg /></span>

      <div className="relative flex flex-col items-center px-6 py-8">
        {/* Constellation stage: 3 New Arrival bubbles behind (z-10) + Circular brand logo center (z-20) */}
        <div className="relative flex h-[228px] w-[236px] items-center justify-center sm:h-[276px] sm:w-[286px] md:h-[336px] md:w-[356px]">
          {BUBBLE_CONFIG.map((bubble, idx) => {
            const index = idx as 0 | 1 | 2;
            return (
              <div
                key={bubble.wrapperClass}
                className={`pointer-events-none absolute z-10 flex items-center justify-center ${bubble.wrapperClass}`}
              >
                {/* Soft pastel halo (~1.45x bubble diameter) */}
                <div
                  aria-hidden="true"
                  className={`absolute h-[145%] w-[145%] rounded-full blur-2xl ${bubble.haloClass}`}
                />
                {/* Circular New Arrival product thumbnail */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={images[index]}
                  alt={bubble.alt}
                  onError={() => handleImageError(index)}
                  className={`relative rounded-full border-2 border-store-ivory/90 object-cover shadow-[0_12px_30px_-8px_rgba(170,160,147,0.22)] ${bubble.sizeClass}`}
                />
              </div>
            );
          })}

          {/* Center Anchor (z-20): Existing 1:1 Circular Halo-framed brand logo */}
          <div className="relative z-20 flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full bg-store-ivory/95 shadow-[0_10px_30px_-6px_rgba(170,160,147,0.18)] md:h-24 md:w-24">
            <svg
              viewBox="0 0 96 96"
              className="branded-loader-arc-outer absolute inset-0 h-[76px] w-[76px] md:h-24 md:w-24"
              aria-hidden="true"
            >
              <circle
                cx="48"
                cy="48"
                r="45"
                fill="none"
                stroke="#8B5E3C"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeDasharray="72 212"
              />
            </svg>
            <svg
              viewBox="0 0 84 84"
              className="branded-loader-arc-inner absolute h-[68px] w-[68px] md:h-[84px] md:w-[84px]"
              aria-hidden="true"
            >
              <circle
                cx="42"
                cy="42"
                r="38"
                fill="none"
                stroke="#D5BCA1"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray="40 30 18 150"
              />
            </svg>
            <div className="branded-loader-pulse flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-store-sand/55 bg-store-beige/65 md:h-16 md:w-16">
              <div className="flex h-[30px] w-[30px] aspect-square shrink-0 items-center justify-center md:h-9 md:w-9">
                <span className="h-full w-full object-contain text-store-charcoal"><BotanicalLeafSvg /></span>
              </div>
            </div>
          </div>
        </div>

        {/* Brand name, quote & progress below (z-20) */}
        <div className="relative z-20 mt-2 overflow-hidden">
          <p className="branded-loader-title pr-1 font-[family-name:var(--font-display)] text-[26px] font-semibold leading-[1.2] tracking-wide text-store-charcoal sm:text-[29px] md:text-[36px]">
            {brand}
          </p>
        </div>

        <div className="branded-loader-quote-wrap relative z-20 mt-2.5 flex min-h-[2.75rem] max-w-xs items-center justify-center">
          <p
            key={quoteIndex}
            className="branded-loader-quote pr-1 font-[family-name:var(--font-display)] text-[16px] font-semibold italic leading-[1.2] text-store-grey sm:text-[17px] md:text-[20px]"
          >
            {QUOTES[quoteIndex]}
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative z-20 mt-6 h-1 w-[116px] overflow-hidden rounded-full bg-store-sand sm:w-[120px] md:w-36"
        >
          <div className="branded-loader-shimmer h-full w-11 rounded-full bg-gradient-to-r from-store-caramel via-store-caramel to-store-sand md:w-14" />
        </div>
      </div>
    </div>
  );
}

export const BrandLoader = BrandedLoader;
