'use client';
import { useState } from 'react';
export function Avatar({ name, url, size = 'md', className = '' }: { name: string; url?: string | null; size?: 'md' | 'lg'; className?: string }) {
  const dimensions = size === 'lg' ? 'size-20 text-2xl' : 'size-11 text-sm';
  return <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--hl-page)] font-bold text-[var(--hl-primary)] ${dimensions} ${className}`} aria-label={name}><AvatarContents key={url ?? ''} name={name} url={url} /></span>;
}
function AvatarContents({ name, url }: { name: string; url?: string | null }) {
  const [broken, setBroken] = useState(false);
  return url && !broken ? <img src={url} alt="" className="block !h-full !w-full rounded-full object-cover object-center" onError={() => setBroken(true)} /> : name.trim().slice(0, 1).toUpperCase() || '•';
}
