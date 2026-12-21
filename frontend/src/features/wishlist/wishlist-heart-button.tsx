'use client';
import { useId, useState, type MouseEvent } from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from './wishlist-provider';

const HEART_PATH = 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z';

export function WishlistHeartButton({ productId, name, className = '', iconSize = 21, strokeWidth = 2.2 }: { productId: string; name: string; className?: string; iconSize?: number; strokeWidth?: number }) {
  const wishlist = useWishlist();
  const saved = wishlist.has(productId);
  const isCard = className.includes('store-wishlist-heart-card');
  const rawId = useId().replace(/:/g, '');
  const unsavedGradId = `heart-unsaved-${rawId}`;
  const savedGradId = `heart-saved-${rawId}`;
  const clipId = `heart-clip-${rawId}`;
  const [pop, setPop] = useState(false);
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault(); event.stopPropagation();
    setPop(false);
    if (!saved) {
      requestAnimationFrame(() => setPop(true));
      window.setTimeout(() => setPop(false), 340);
    }
    void wishlist.toggle(productId).catch(() => undefined);
  };
  return <button type="button" className={`group/heart store-wishlist-heart !bg-transparent border-0 shadow-none backdrop-blur-none p-1.5 relative inline-flex items-center justify-center ${saved ? 'is-saved' : ''} ${pop ? 'is-pop' : ''} ${className}`}
    aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`} aria-pressed={saved} onClick={toggle}>
    {!saved && !isCard && <span aria-hidden="true" className="store-wishlist-halo pointer-events-none absolute -inset-2 rounded-full"
      style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }} />}
    {isCard ? (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width={iconSize}
        height={iconSize}
        className="relative will-change-transform transition-[transform,filter] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] drop-shadow-[0_2px_3px_rgba(0,0,0,0.34)] group-hover/heart:drop-shadow-[0_6px_8px_rgba(0,0,0,0.44)] group-hover/heart:[transform:perspective(220px)_translateY(-2px)_scale(1.18)_rotateX(8deg)_rotateY(-8deg)] group-active/heart:scale-90 group-active/heart:translate-y-0 motion-reduce:transition-none motion-reduce:transform-none"
      >
        <defs>
          <radialGradient id={unsavedGradId} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="rgba(120, 120, 120, 0.34)" />
            <stop offset="52%" stopColor="rgba(32, 32, 32, 0.42)" />
            <stop offset="100%" stopColor="rgba(10, 10, 10, 0.62)" />
          </radialGradient>
          <radialGradient id={savedGradId} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="55%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </radialGradient>
          <clipPath id={clipId}>
            <path d={HEART_PATH} />
          </clipPath>
        </defs>
        <path
          d={HEART_PATH}
          fill={saved ? `url(#${savedGradId})` : `url(#${unsavedGradId})`}
          stroke={saved ? '#B91C1C' : '#FFFFFF'}
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse
          cx="7.4"
          cy="6.7"
          rx="2.3"
          ry="1.15"
          transform="rotate(-28 7.4 6.7)"
          clipPath={`url(#${clipId})`}
          fill={saved ? 'rgba(255, 255, 255, 0.30)' : 'rgba(255, 255, 255, 0.24)'}
          pointerEvents="none"
        />
      </svg>
    ) : (
      <Heart className={`relative${saved ? ' drop-shadow-none [filter:none]' : ''}`} size={iconSize} strokeWidth={strokeWidth} stroke={saved ? '#DC2626' : '#FFFFFF'} fill={saved ? '#DC2626' : 'none'} />
    )}
  </button>;
}
