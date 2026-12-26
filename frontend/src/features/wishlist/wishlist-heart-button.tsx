'use client';
import { useId, useState, type MouseEvent } from 'react';
import { useWishlist } from './wishlist-provider';

const HEART_PATH =
  'M12 21.2L3.5 12.7C1.5 10.7 1.5 7.4 3.5 5.4C5.5 3.4 8.8 3.4 10.8 5.4L12 6.6L13.2 5.4C15.2 3.4 18.5 3.4 20.5 5.4C22.5 7.4 22.5 10.7 20.5 12.7L12 21.2Z';

export function WishlistHeartIcon({
  saved,
  size = 28,
  strokeWidth = 1.75,
}: {
  saved: boolean;
  size?: number;
  strokeWidth?: number;
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9-_]/g, '');
  const savedGradId = `heart-saved-${rawId}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="relative shrink-0 will-change-transform transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/heart:[transform:translateY(-2px)_scale(1.15)] motion-reduce:transition-none motion-reduce:[transform:none]"
    >
      <defs>
        <linearGradient id={savedGradId} gradientUnits="userSpaceOnUse" x1="2" y1="6" x2="22" y2="18">
          <stop offset="0%" stopColor="#FF002A" />
          <stop offset="38%" stopColor="#FF0A14" />
          <stop offset="72%" stopColor="#FF4500" />
          <stop offset="100%" stopColor="#FF6A00" />
        </linearGradient>
      </defs>
      <path
        d={HEART_PATH}
        fill={saved ? `url(#${savedGradId})` : '#000000'}
        fillOpacity={saved ? 1 : 0.25}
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
  iconSize = 28,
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
