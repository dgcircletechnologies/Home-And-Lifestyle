'use client';
import Link from 'next/link';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag, Play } from 'lucide-react';
import { catalog, rupees, type StoreProduct, type StoreReviews, type StoreVariant } from './catalog';
import { StorePhoto } from './storefront-ui';
import { ProductAboutSection } from './product-about-section';
import { ProductReviewsSection } from './product-reviews-section';
import { AddedToCartModal } from './added-to-cart-modal';
import { useCart } from '../cart/cart-provider';
import { WishlistHeartButton } from '../wishlist/wishlist-heart-button';

type Tab = 'about' | 'reviews';
const lowStock = (stock: number) => stock > 0 && stock <= 5;

export function ProductPage({ slug }: { slug: string }) {
  const [product, setProduct] = useState<StoreProduct>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [variantId, setVariantId] = useState('');
  const [image, setImage] = useState(0);
  const [tab, setTab] = useState<Tab>('about');
  const [notice, setNotice] = useState('');
  const [addedModalOpen, setAddedModalOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const cart = useCart();
  const [reviews, setReviews] = useState<StoreReviews>();
  const [reviewError, setReviewError] = useState('');
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const tabsRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLButtonElement>(null);
  const reviewsRef = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<number | null>(null);

  useEffect(() => {
    let live = true;
    catalog.product(slug).then(value => {
      if (!live) return;
      setProduct(value);
      const sorted = [...value.variants].sort((a, b) => a.effectivePricePaise - b.effectivePricePaise || a.id.localeCompare(b.id));
      setVariantId((sorted.find(item => item.stockQuantity > 0) ?? sorted[0])?.id ?? '');
    }).catch(() => { if (live) setError('This piece is not available right now.'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [slug]);

  const loadReviews = useCallback(async (page = 1) => {
    setReviewsLoading(true); setReviewError('');
    try {
      const next = await catalog.reviews(slug, page);
      setReviews(current => page === 1 || !current ? next : { ...next, items: [...current.items, ...next.items] });
    } catch { setReviewError('Reviews could not be loaded. Please try again.'); }
    finally { setReviewsLoading(false); }
  }, [slug]);
  useEffect(() => {
    let live = true;
    catalog.reviews(slug).then(value => { if (live) setReviews(value); })
      .catch(() => { if (live) setReviewError('Reviews could not be loaded. Please try again.'); })
      .finally(() => { if (live) setReviewsLoading(false); });
    return () => { live = false; };
  }, [slug]);

  if (loading) return <div className="store-detail store-pdp" role="status">Opening the piece…</div>;
  if (error || !product) return <div className="store-detail store-empty"><h1>Piece unavailable</h1><p>{error}</p><Link href="/shop">Explore other pieces</Link></div>;
  const chosen = product.variants.find(item => item.id === variantId);
  const images = (product.images ?? []).slice(0,2);
  const mediaCount = images.length + (product.videoUrl ? 1 : 0);
  const picture = images[image];
  const moveImage = (direction: number) => setImage(current => (current + direction + mediaCount) % mediaCount);
  const chooseReviews = () => {
    setTab('reviews');
    requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }));
  };
  const addToCart = async (variant: StoreVariant) => { setAdding(true); setNotice(''); try { await cart.add(variant.id, 1); setAddedModalOpen(true); } catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Could not add this piece. Please try again.'); } finally { setAdding(false); } };
  const switchTab = (next: Tab) => { setTab(next); (next === 'about' ? aboutRef : reviewsRef).current?.focus(); };
  const reviewCount = reviews?.summary.reviewCount ?? 0;
  const stock = chosen?.stockQuantity ?? 0;
  const activeOffer = chosen?.offer ?? product.offer ?? null;
  const offerEndDate = activeOffer?.endsAt ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(activeOffer.endsAt)) : null;

  return <div className="store-detail store-pdp pb-24 md:pb-0">
    <StoreBreadcrumb current={product.name} parent={product.categories[0] ? { label: product.categories[0].name, href: `/categories/${product.categories[0].slug}` } : undefined}/>
    <div className="store-pdp-grid">
      <section className="store-pdp-gallery" aria-label={`${product.name} gallery`}><div className="store-pdp-main" onTouchStart={event => { swipeStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={event => { if (swipeStart.current === null || mediaCount < 2) return; const distance = event.changedTouches[0]?.clientX - swipeStart.current; if (Math.abs(distance) > 50) moveImage(distance < 0 ? 1 : -1); swipeStart.current = null; }}>{product.videoUrl && image === images.length ? <video key={product.videoUrl} src={product.videoUrl} poster={images[0]?.url} controls playsInline preload="metadata" aria-label={`${product.name} video`}/> : <StorePhoto key={picture?.url ?? 'missing'} url={picture?.url} alt={picture?.altText || product.name} priority/>}{mediaCount > 1 && <><button type="button" className="store-gallery-arrow store-gallery-prev bg-white/90 hover:bg-white text-store-charcoal border border-black/10 shadow-sm" aria-label={product.videoUrl ? 'Previous gallery item' : 'Previous image'} onClick={() => moveImage(-1)}><ArrowLeft size={20}/></button><button type="button" className="store-gallery-arrow store-gallery-next bg-white/90 hover:bg-white text-store-charcoal border border-black/10 shadow-sm" aria-label={product.videoUrl ? 'Next gallery item' : 'Next image'} onClick={() => moveImage(1)}><ArrowRight size={20}/></button><span className="store-gallery-count" aria-live="polite">{image + 1} / {mediaCount}</span></>}{!(product.videoUrl && image === images.length) && <WishlistHeartButton productId={product.id} name={product.name} className="store-wishlist-heart-pdp" />}</div>{mediaCount > 1 && <div className="store-pdp-thumbnails" aria-label="Product media">{images.map((item, index) => <button type="button" key={`${item.url}-${index}`} aria-label={`Show image ${index + 1}`} aria-pressed={image === index} onClick={() => setImage(index)}><img src={item.url} alt=""/></button>)}{product.videoUrl && <button type="button" className="store-pdp-video-thumb" aria-label="Show product video" aria-pressed={image === images.length} onClick={() => setImage(images.length)}>{images[0]?.url && <img src={images[0].url} alt=""/>}<Play size={22} aria-hidden="true"/></button>}</div>}</section>
      <section className="store-pdp-summary flex flex-col md:block" aria-label="Product information">
        <p className="store-kicker order-1">{product.categories[0]?.name ?? 'Home & Lifestyle'}</p>
        <h1 className="order-3">{product.name}</h1>
        <div className="order-2 flex flex-wrap items-center justify-between gap-2 md:contents">
          {Boolean(product.tags?.length) && <div className="store-pdp-tags" aria-label="Product tags">{product.tags?.map(tag => <span key={tag}>{tag}</span>)}</div>}
          <button type="button" className="store-pdp-rating" onClick={chooseReviews} aria-label={reviewCount ? `Rated ${reviews?.summary.averageRating?.toFixed(1)} out of 5 from ${reviewCount} reviews. Read reviews.` : 'No reviews yet. Read reviews.'}><span className="store-pdp-stars" aria-hidden="true"><span className="store-pdp-stars-base">★★★★★</span><span className="store-pdp-stars-fill" style={{ width: `${(reviews?.summary.averageRating ?? 0) * 20}%` }}>★★★★★</span></span></button>
        </div>
        <div className="order-4 md:contents">
          {chosen && <div className="store-pdp-price"><strong>{rupees(chosen.effectivePricePaise)}</strong>{chosen.compareAtPricePaise && <del>{rupees(chosen.compareAtPricePaise)}</del>}</div>}
          {activeOffer && <div className="store-pdp-offer mt-3 rounded-xl border border-store-taupe/40 bg-store-ivory px-3.5 py-2.5"><div className="flex flex-wrap items-center gap-2">{activeOffer.discountLabel && <span className="inline-flex items-center rounded-full bg-store-caramel px-2.5 py-0.5 text-xs font-semibold tracking-wide text-white uppercase tabular-nums">{activeOffer.discountLabel}</span>}<span className="text-sm font-semibold text-store-charcoal">{activeOffer.title}</span></div>{offerEndDate && <p className="mt-1 text-xs text-[#605954]">Valid until {offerEndDate}</p>}</div>}
          <div className="store-pdp-variants"><div className="store-pdp-label-row"><h2>{product.variants.length > 1 ? 'Select your piece' : 'Your piece'}</h2>{chosen && <span>SKU {chosen.sku}</span>}</div><div className="store-variant-options" role="group" aria-label="Variant prices">{product.variants.map(item => <button type="button" key={item.id} className="relative" aria-label={`${item.sku}, ${rupees(item.effectivePricePaise)}${item.stockQuantity === 0 ? ', out of stock' : ''}`} aria-pressed={item.id === variantId} onClick={() => { setVariantId(item.id); setNotice(''); }}><span className="tabular-nums">{rupees(item.effectivePricePaise)}</span>{item.compareAtPricePaise && <del className="tabular-nums">{rupees(item.compareAtPricePaise)}</del>}<span className="store-variant-stock absolute bottom-1.5 right-2.5 text-[10px] font-medium leading-none" data-stock={item.stockQuantity === 0 ? 'out' : lowStock(item.stockQuantity) ? 'low' : 'in'}>{item.stockQuantity === 0 ? 'Out of Stock' : lowStock(item.stockQuantity) ? 'Low Stock' : 'In Stock'}</span></button>)}</div></div>
          {chosen && Array.isArray(chosen.attributes) && chosen.attributes.length > 0 && <div className="store-pdp-feature-preview">{chosen.attributes.filter(item => item.title && item.value).map((item, index) => <span key={`${item.title}-${index}`}><strong>{item.title}:</strong> {item.value}</span>)}</div>}
          <div className="store-pdp-actions"><button type="button" className="store-pdp-button store-pdp-button-primary" disabled={!chosen || stock <= 0 || adding} onClick={() => { if (chosen) void addToCart(chosen); }}><ShoppingBag size={18}/> {adding ? 'Adding…' : 'Add to Cart'}</button>{chosen && stock > 0 ? <Link className="store-pdp-button store-pdp-button-secondary" href={`/checkout?mode=direct&variantId=${encodeURIComponent(chosen.id)}&quantity=1`}>Order Now <ArrowRight size={17}/></Link> : <button type="button" className="store-pdp-button store-pdp-button-secondary" disabled>Order Now <ArrowRight size={17}/></button>}</div>{notice && <p className="store-pdp-notice" role="status">{notice}</p>}
        </div>
      </section>
    </div>
    <div className="store-pdp-tabs" ref={tabsRef}><div className="store-pdp-tablist" role="tablist" aria-label="Product details" onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); switchTab(tab === 'about' ? 'reviews' : 'about'); } }}><button type="button" role="tab" id="product-tab-about" ref={aboutRef} aria-controls="product-panel-about" aria-selected={tab === 'about'} tabIndex={tab === 'about' ? 0 : -1} onClick={() => setTab('about')}>About</button><button type="button" role="tab" id="product-tab-reviews" ref={reviewsRef} aria-controls="product-panel-reviews" aria-selected={tab === 'reviews'} tabIndex={tab === 'reviews' ? 0 : -1} onClick={() => setTab('reviews')}>Reviews ({reviewCount})</button></div><div role="tabpanel" id={`product-panel-${tab}`} aria-labelledby={`product-tab-${tab}`} tabIndex={0}>{tab === 'about' ? <ProductAboutSection product={product} variant={chosen}/> : <ProductReviewsSection slug={slug} reviews={reviews} loading={reviewsLoading} error={reviewError} onRefresh={() => void loadReviews()} onLoadMore={() => void loadReviews((reviews?.page ?? 1) + 1)}/>}</div></div>
    {addedModalOpen && (
      <AddedToCartModal
        onClose={() => setAddedModalOpen(false)}
        productName={product.name}
        variantSummary={chosen?.attributes?.filter(item => item.title && item.value).map(item => item.value).join(' · ') || undefined}
        sku={chosen?.sku}
        priceLabel={chosen ? rupees(chosen.effectivePricePaise) : undefined}
      />
    )}
    <div className="store-pdp-mobile-bar fixed bottom-0 left-0 right-0 z-50 md:hidden bg-store-ivory border-t border-store-charcoal/15 shadow-[0_-6px_20px_-6px_rgba(170,160,147,0.12)] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="store-pdp-button store-pdp-button-solid-outline" disabled={!chosen || stock <= 0 || adding} onClick={() => { if (chosen) void addToCart(chosen); }}><ShoppingBag size={18}/> {adding ? 'Adding…' : 'Add to Cart'}</button>
        {chosen && stock > 0 ? <Link className="store-pdp-button store-pdp-button-primary" href={`/checkout?mode=direct&variantId=${encodeURIComponent(chosen.id)}&quantity=1`}>Order Now <ArrowRight size={17}/></Link> : <button type="button" className="store-pdp-button store-pdp-button-primary" disabled>Order Now <ArrowRight size={17}/></button>}
      </div>
    </div>
  </div>;
}
