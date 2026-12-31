'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useWishlist } from '../../features/wishlist/wishlist-provider';
import { useCart } from '../../features/cart/cart-provider';
import { productHref, rupees } from '../../features/store/catalog';
import { ProductRatingBadge, StorePhoto } from '../../features/store/storefront-ui';
import { WishlistHeartButton } from '../../features/wishlist/wishlist-heart-button';
import { WishlistGridSkeleton } from '../../components/Skeletons';
import { StorePageCornerLeaves } from '../../components/storefront-ambient-backdrop';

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
  return <div className="store-browse store-wishlist-page store-wishlist-viewport relative flex min-h-[calc(100dvh-65px+16px)] flex-col bg-[#F4EFE6] text-left md:static md:min-h-[calc(100dvh-178px+16px)]">
    <StorePageCornerLeaves />
    <div className="relative z-10 flex flex-1 flex-col md:static md:z-auto"><header className="text-left"><h1 className="store-editorial-title text-[#25221F]">Your <em>Wishlist</em></h1>
      <p className="mt-2 text-[#887D70]">{wishlist.count} {wishlist.count === 1 ? 'piece' : 'pieces'} saved</p>
      {(error || wishlist.error) && <p role="alert" className="mt-4 text-red-700">{error || wishlist.error}</p>}</header>
      {wishlist.loading ? <WishlistGridSkeleton count={4} /> : wishlist.items.length === 0 ? <div className="store-wishlist-empty-region flex flex-1 flex-col justify-center"><div className="rounded-2xl bg-white p-6 text-center sm:p-10"><Heart className="mx-auto text-[#8B5E3C]" size={34}/><h2 className="store-section-emphasis mt-4"><StoreItalicLastWord text="Your Wishlist Is Waiting"/></h2><p className="mt-2">Save pieces you love and find them here.</p><Link href="/shop" className="btn-primary-gradient mt-6 inline-flex rounded-full px-6 py-3 font-semibold text-white">Explore Collection →</Link></div></div> :
      <div className="mt-5 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-3 md:gap-5 lg:grid-cols-4">{wishlist.items.map(item => <article key={item.productId} className={`flex h-full flex-col overflow-hidden rounded-2xl border-0 bg-white p-0 shadow-[0_4px_14px_rgba(37,34,31,0.08),0_1px_3px_rgba(37,34,31,0.06)] md:shadow-sm transition-opacity duration-150 ${busy === item.productId ? 'opacity-65' : ''}`}><div className="store-wishlist-page-media relative aspect-square w-full overflow-hidden rounded-t-2xl bg-[#E5D6C4]"><Link href={productHref(item.product)} className="store-wishlist-page-image absolute inset-0 block h-full w-full overflow-hidden rounded-t-2xl"><StorePhoto url={item.product.image?.url} alt={item.product.image?.altText || item.product.name}/></Link><WishlistHeartButton productId={item.productId} name={item.product.name} className="store-wishlist-heart-card" />{!item.product.available && <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium md:py-1 md:text-xs">Out of stock</span>}{item.product.discountLabel && <span className="store-offer-ribbon"><span className="store-offer-ribbon-surface">{item.product.discountLabel}</span></span>}<ProductRatingBadge product={item.product} /></div><div className="flex flex-1 flex-col gap-0.5 p-2.5 md:gap-0 md:p-4"><Link href={productHref(item.product)} title={item.product.name} aria-label={item.product.name} className="store-wishlist-title mt-0 mb-0.5 md:my-0 block text-[13px] md:text-base font-semibold leading-snug md:leading-normal text-[#25221F]">{item.product.name}</Link><div className="store-wishlist-price-row my-1.5 md:my-2 flex flex-nowrap items-baseline gap-1.5 md:gap-2 whitespace-nowrap min-w-0 overflow-hidden tabular-nums">{item.product.minPricePaise === null ? <span className="text-[11.5px] md:text-sm font-medium text-[#8B5E3C]">Price unavailable</span> : <><span className="store-price-amount shrink-0 text-[13px] md:text-base font-bold tracking-tight text-[#4C341E] tabular-nums leading-none">{rupees(item.product.minPricePaise)}</span>{item.product.compareAtPricePaise !== null && item.product.compareAtPricePaise > item.product.minPricePaise && <del className="shrink-0 text-[11px] md:text-xs font-medium text-[#DC2626]/85 line-through tabular-nums leading-none">{rupees(item.product.compareAtPricePaise)}</del>}</>}</div><div className="mt-auto pt-1.5 md:pt-2.5"><button type="button" aria-label={item.product.variantCount === 1 ? 'Move to cart' : 'Choose options'} disabled={!item.product.available || busy === item.productId} onClick={()=>void move(item)} className="store-wishlist-move btn-primary-gradient flex w-full flex-row items-center justify-center gap-1.5 md:gap-2 whitespace-nowrap rounded-full bg-[#8B5E3C] px-2.5 py-1.5 md:px-4 md:py-2.5 h-8 md:h-auto md:min-h-[42px] text-[11.5px] md:text-sm font-semibold text-white disabled:opacity-50"><ShoppingBag size={14} aria-hidden="true" className="shrink-0 md:w-[18px] md:h-[18px]"/><span className="whitespace-nowrap">{item.product.variantCount === 1 ? 'Move to Cart' : 'Choose Options'}</span></button></div></div></article>)}</div>}
    </div>
  </div>;
}
