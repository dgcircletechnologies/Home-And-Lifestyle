'use client';
import { useId, useState, type MouseEvent } from 'react';
import { useWishlist } from './wishlist-provider';

const HEART_PATH =
  'M12 21.2L3.5 12.7C1.5 10.7 1.5 7.4 3.5 5.4C5.5 3.4 8.8 3.4 10.8 5.4L12 6.6L13.2 5.4C15.2 3.4 18.5 3.4 20.5 5.4C22.5 7.4 22.5 10.7 20.5 12.7L12 21.2Z';

export function WishlistHeartIcon({
  saved,
  size = 24,
  strokeWidth = 1.75,
}: {
  saved: boolean;
  size?: number;
  strokeWidth?: number;
}) {
  const rawId = useId().replace(/:/g, '');
  const unsavedGradId = `heart-unsaved-${rawId}`;
  const savedGradId = `heart-saved-${rawId}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`relative shrink-0 will-change-transform transition-[transform,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        saved
          ? 'drop-shadow-[0_3px_6px_rgba(255,35,0,0.28)] group-hover/heart:drop-shadow-[0_6px_10px_rgba(255,35,0,0.38)]'
          : 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.34)] group-hover/heart:drop-shadow-[0_5px_8px_rgba(0,0,0,0.42)]'
      } group-hover/heart:[transform:translateY(-2px)_scale(1.15)] group-active/heart:[transform:scale(0.92)_translateY(0)] motion-reduce:transition-none motion-reduce:[transform:none]`}
    >
      <defs>
        <linearGradient id={unsavedGradId} x1="20%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="rgba(32, 32, 32, 0.40)" />
          <stop offset="100%" stopColor="rgba(10, 10, 10, 0.58)" />
        </linearGradient>
        <linearGradient id={savedGradId} x1="20%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#FF002B" />
          <stop offset="50%" stopColor="#FF1A1A" />
          <stop offset="100%" stopColor="#FF5500" />
        </linearGradient>
      </defs>
      <path
        d={HEART_PATH}
        fill={saved ? `url(#${savedGradId})` : `url(#${unsavedGradId})`}
        stroke={saved ? 'none' : '#FFFFFF'}
        strokeWidth={saved ? 0 : strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WishlistHeartButton({
  productId,
  name,
  className = '',
  iconSize = 24,
  strokeWidth = 1.75,
}: {
  productId: string;
  name: string;
  className?: string;
  iconSize?: number;
  strokeWidth?: number;
}) {
  const wishlist = useWishlist();
  const saved = wishlist.has(productId);
  const [pop, setPop] = useState(false);

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setPop(false);
    if (!saved) {
      requestAnimationFrame(() => setPop(true));
      window.setTimeout(() => setPop(false), 340);
    }
    void wishlist.toggle(productId).catch(() => undefined);
  };

  return (
    <button
      type="button"
      className={`group/heart store-wishlist-heart !bg-transparent border-0 shadow-none backdrop-blur-none p-1.5 relative inline-flex items-center justify-center ${
        saved ? 'is-saved' : ''
      } ${pop ? 'is-pop' : ''} ${className}`}
      aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      aria-pressed={saved}
      onClick={toggle}
    >
      <WishlistHeartIcon saved={saved} size={iconSize} strokeWidth={strokeWidth} />
    </button>
  );
}
