'use client';

import { useId } from 'react';

const TAG_OUTER_PATH =
  'M14 4 H106 C110 4 114 5.5 117 8 L138 22 C142 24.8 142 29.2 138 32 L117 46 C114 48.5 110 50 106 50 H14 C8.5 50 4 45.5 4 40 V14 C4 8.5 8.5 4 14 4 Z';

const TAG_STITCH_PATH =
  'M15 9 H104.5 C107.5 9 110.5 10 113 11.8 L131.5 24 C133.8 25.6 133.8 28.4 131.5 30 L113 42.2 C110.5 44 107.5 45 104.5 45 H15 C11.7 45 9 42.3 9 39 V15 C9 11.7 11.7 9 15 9 Z';

export function CategoryOfferSunburst({ label }: { label: string }) {
  const rawId = useId().replace(/:/g, '');
  const tagGradId = `hangtag-grad-${rawId}`;
  const holeMaskId = `hangtag-hole-${rawId}`;
  const amount = label.replace(/\s+OFF$/i, '');

  return (
    <span
      className="category-offer-sunburst relative hidden h-[38px] w-auto aspect-[148/54] shrink-0 items-center justify-center drop-shadow-[0_3px_8px_rgba(200,16,16,0.28)] sm:h-[44px] md:inline-flex md:h-[48px]"
      aria-label={label}
    >
      <svg viewBox="0 0 148 54" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={tagGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EF1E1E" />
            <stop offset="100%" stopColor="#C81010" />
          </linearGradient>
          <mask id={holeMaskId}>
            <rect x="0" y="0" width="148" height="54" fill="#FFFFFF" />
            <circle cx="117" cy="27" r="6.5" fill="#000000" />
          </mask>
        </defs>

        <path d={TAG_OUTER_PATH} fill={`url(#${tagGradId})`} mask={`url(#${holeMaskId})`} />
        <path
          d={TAG_STITCH_PATH}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeDasharray="6 4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-row items-center justify-center gap-1 whitespace-nowrap pr-[24%] text-center font-sans text-[12px] font-extrabold uppercase leading-none tracking-[0.02em] text-white tabular-nums lining-nums sm:text-[13.5px] md:text-[15px]"
      >
        <span>{amount}</span>
        <span>OFF</span>
      </span>
    </span>
  );
}
