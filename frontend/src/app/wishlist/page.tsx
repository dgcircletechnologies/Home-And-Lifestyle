'use client';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useWishlist } from '../../features/wishlist/wishlist-provider';
import { useCart } from '../../features/cart/cart-provider';
import { productHref, rupees } from '../../features/store/catalog';
import { StorePhoto } from '../../features/store/storefront-ui';

export default function WishlistPage() {
  const wishlist = useWishlist(); const cart = useCart(); const [error, setError] = useState(''); const [busy, setBusy] = useState('');
  const move = async (item: typeof wishlist.items[number]) => {
    const variants = item.product.variants.filter(variant => variant.stockQuantity > 0);
    if (!variants.length) return;
    if (item.product.variantCount !== 1) { window.location.assign(productHref(item.product)); return; }
    setBusy(item.productId); setError('');
    try { await cart.add(variants[0].id); await wishlist.remove(item.productId); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not move this piece.'); }
    finally { setBusy(''); }
  };
  return <div className="min-h-screen bg-[#F4EFE6] px-4 py-10 md:px-10 md:py-16">
    <div className="mx-auto max-w-7xl"><h1 className="font-[family-name:var(--font-display)] text-5xl md:text-6xl text-[#25221F]">Your <em>Wishlist</em></h1>
      <p className="mt-2 text-[#887D70]">{wishlist.count} {wishlist.count === 1 ? 'piece' : 'pieces'} saved</p>
      {(error || wishlist.error) && <p role="alert" className="mt-4 text-red-700">{error || wishlist.error}</p>}
      {wishlist.loading ? <p className="mt-10">Loading your wishlist…</p> : wishlist.items.length === 0 ? <div className="mt-12 rounded-2xl bg-white p-10 text-center"><Heart className="mx-auto text-[#8B5E3C]" size={34}/><h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl">Your wishlist is waiting</h2><p className="mt-2">Save pieces you love and find them here.</p><Link href="/shop" className="mt-6 inline-flex rounded-full bg-[#8B5E3C] px-6 py-3 font-semibold text-white">Explore Collection →</Link></div> :
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4">{wishlist.items.map(item => <article key={item.productId} className="overflow-hidden rounded-2xl bg-white shadow-sm"><div className="relative aspect-[4/5]"><Link href={productHref(item.product)} className="store-wishlist-page-image block h-full"><StorePhoto url={item.product.image?.url} alt={item.product.image?.altText || item.product.name}/></Link><button type="button" aria-label={`Remove ${item.product.name} from wishlist`} className="store-wishlist-heart is-saved !bg-transparent bg-transparent border-0 shadow-none p-1 hover:!bg-transparent" onClick={()=>void wishlist.remove(item.productId).catch(()=>undefined)}><Heart size={17} fill="currentColor"/></button>{!item.product.available && <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-1 text-xs">Out of stock</span>}{item.product.discountLabel && <span className="absolute left-2 bottom-2 rounded-full bg-[#D5BCA1] px-2 py-1 text-xs">{item.product.discountLabel}</span>}</div><div className="p-3.5 sm:p-4"><Link href={productHref(item.product)} className="font-semibold text-[#25221F]">{item.product.name}</Link><p className="mt-1 font-semibold text-[#8B5E3C]">{item.product.minPricePaise === null ? 'Price unavailable' : rupees(item.product.minPricePaise)} {item.product.compareAtPricePaise !== null && <del className="ml-1 text-xs text-red-700">{rupees(item.product.compareAtPricePaise)}</del>}</p><button type="button" aria-label={item.product.variantCount === 1 ? 'Move to cart' : 'Choose options'} disabled={!item.product.available || busy === item.productId} onClick={()=>void move(item)} className="store-wishlist-move mt-3 flex w-full flex-row items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#8B5E3C] px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white disabled:opacity-50"><ShoppingBag size={18} aria-hidden="true" className="shrink-0"/><span className="whitespace-nowrap">{item.product.variantCount === 1 ? 'Move to Cart' : 'Choose Options'}</span></button></div></article>)}</div>}
    </div>
  </div>;
}
