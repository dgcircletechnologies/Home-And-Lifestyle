'use client';
import { useState, type MouseEvent } from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from './wishlist-provider';

export function WishlistHeartButton({ productId, name, className = '', iconSize = 21, strokeWidth = 2.2 }: { productId: string; name: string; className?: string; iconSize?: number; strokeWidth?: number }) {
  const wishlist = useWishlist();
  const saved = wishlist.has(productId);
  const [pop, setPop] = useState(false);
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault(); event.stopPropagation();
    setPop(false);
    requestAnimationFrame(() => setPop(true));
    window.setTimeout(() => setPop(false), 420);
    void wishlist.toggle(productId).catch(() => undefined);
  };
  return <button type="button" className={`store-wishlist-heart !bg-transparent border-0 shadow-none p-1.5 relative inline-flex items-center justify-center ${saved ? 'is-saved' : ''} ${pop ? 'is-pop' : ''} ${className}`}
    aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`} aria-pressed={saved} onClick={toggle}>
    {!saved && <span aria-hidden="true" className="store-wishlist-halo pointer-events-none absolute -inset-2 rounded-full"
      style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }} />}
    <Heart className={`relative${saved ? ' drop-shadow-none [filter:none]' : ''}`} size={iconSize} strokeWidth={strokeWidth} stroke={saved ? '#DC2626' : '#FFFFFF'} fill={saved ? '#DC2626' : 'none'} />
  </button>;
}
