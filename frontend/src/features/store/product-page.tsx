'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import Link from 'next/link';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { useReportPageLoading } from '../../components/page-load-context';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag, Play } from 'lucide-react';
import { catalog, rupees, type StoreProduct, type StoreReviews, type StoreVariant } from './catalog';
import { ProductCard, StorePhoto } from './storefront-ui';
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
  useReportPageLoading(loading);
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
  const [similarProducts, setSimilarProducts] = useState<StoreProduct[]>([]);
  const tabsRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLButtonElement>(null);
  const reviewsRef = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<number | null>(null);
  const [autoPaused, setAutoPaused] = useState(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  useEffect(() => {
    let live = true;
    const categorySlug = product?.categories[0]?.slug;
    if (!product || !categorySlug) {
      setSimilarProducts([]);
      return;
    }
    catalog.products(new URLSearchParams({ category: categorySlug, page: '1' }))
      .then(res => {
        if (!live) return;
        setSimilarProducts(res.items.filter(item => item.id !== product.id).slice(0, 10));
      })
      .catch(() => {
        if (live) setSimilarProducts([]);
      });
    return () => { live = false; };
  }, [product]);

  const images = (product?.images ?? []).slice(0, 2);
  const mediaCount = images.length + (product?.videoUrl ? 1 : 0);

  useEffect(() => {
    setImage(0);
    setAutoPaused(false);
    if (resumeTimer.current) { clearTimeout(resumeTimer.current); resumeTimer.current = null; }
  }, [slug, variantId]);

  useEffect(() => {
    if (mediaCount <= 1 || autoPaused) return;
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mobileQuery.matches || motionQuery.matches) return;
    const id = setInterval(() => {
      setImage(current => (current + 1) % mediaCount);
    }, 3500);
    return () => clearInterval(id);
  }, [mediaCount, autoPaused]);

  useEffect(() => () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  }, []);

  if (loading) return <div className="store-detail store-pdp" role="status">Opening the piece…</div>;
  if (error || !product) return <div className="store-detail store-empty"><h1 className="store-editorial-title"><StoreItalicLastWord text="Piece Unavailable"/></h1><p>{error}</p><Link href="/shop">Explore other pieces</Link></div>;
  const chosen = product.variants.find(item => item.id === variantId);
  const moveImage = (direction: number) => setImage(current => (current + direction + mediaCount) % mediaCount);

  const pauseAutoSlide = () => {
    setAutoPaused(true);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  };
  const scheduleAutoResume = () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setAutoPaused(false), 4000);
  };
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
      <section className="store-pdp-gallery" aria-label={`${product.name} gallery`}><div className="store-pdp-main group relative w-full rounded-2xl overflow-hidden bg-[#F4EFE6]" onTouchStart={event => { swipeStart.current = event.touches[0]?.clientX ?? null; pauseAutoSlide(); }} onTouchEnd={event => { scheduleAutoResume(); if (swipeStart.current === null || mediaCount < 2) return; const distance = event.changedTouches[0]?.clientX - swipeStart.current; if (Math.abs(distance) > 50) moveImage(distance < 0 ? 1 : -1); swipeStart.current = null; }} onTouchCancel={scheduleAutoResume}><div className="flex h-full w-full transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${image * 100}%)` }}>{images.length ? images.map((item, index) => <div key={`${item.url}-${index}`} className="h-full w-full shrink-0"><StorePhoto url={item.url} alt={item.altText || product.name} priority={index === 0}/></div>) : <div className="h-full w-full shrink-0"><StorePhoto url={undefined} alt={product.name} priority/></div>}{product.videoUrl && <div className="h-full w-full shrink-0"><video key={product.videoUrl} src={product.videoUrl} poster={images[0]?.url} controls playsInline preload="metadata" aria-label={`${product.name} video`}/></div>}</div>{mediaCount > 1 && <><button type="button" className="store-gallery-arrow store-gallery-prev !left-3.5 !z-20 hidden md:grid bg-white/90 hover:bg-white text-store-charcoal border border-black/10 shadow-sm" aria-label={product.videoUrl ? 'Previous gallery item' : 'Previous image'} onClick={() => moveImage(-1)}><ArrowLeft size={20}/></button><button type="button" className="store-gallery-arrow store-gallery-next !right-3.5 !z-20 hidden md:grid bg-white/90 hover:bg-white text-store-charcoal border border-black/10 shadow-sm" aria-label={product.videoUrl ? 'Next gallery item' : 'Next image'} onClick={() => moveImage(1)}><ArrowRight size={20}/></button><span className="store-gallery-count !bottom-3.5 !left-3.5 !z-20" aria-live="polite">{image + 1} / {mediaCount}</span></>}{!(product.videoUrl && image === images.length) && <WishlistHeartButton productId={product.id} name={product.name} className="store-wishlist-heart-pdp !top-3.5 !right-3.5 !z-20" iconSize={32} strokeWidth={1.8} />}</div>{mediaCount > 1 && <div className="store-pdp-thumbnails !mt-3 hidden md:flex" aria-label="Product media">{images.map((item, index) => <button type="button" key={`${item.url}-${index}`} aria-label={`Show image ${index + 1}`} aria-pressed={image === index} onClick={() => setImage(index)}><img src={item.url} alt=""/></button>)}{product.videoUrl && <button type="button" className="store-pdp-video-thumb" aria-label="Show product video" aria-pressed={image === images.length} onClick={() => setImage(images.length)}>{images[0]?.url && <img src={images[0].url} alt=""/>}<Play size={22} aria-hidden="true"/></button>}</div>}</section>
      <section className="store-pdp-summary flex flex-col md:block" aria-label="Product information">
        <p className="store-kicker order-1">{product.categories[0]?.name ?? 'Home & Lifestyle'}</p>
        <h1 className="order-3 store-product-title">{product.name}</h1>
        <div className="order-2 my-1.5 flex flex-wrap items-center justify-between gap-2 md:my-2">
          {Boolean(product.tags?.length) && <div className="store-pdp-tags !m-0" aria-label="Product tags">{product.tags?.map(tag => <span key={tag}>{tag}</span>)}</div>}
          {reviewCount > 0 && <button type="button" className="store-pdp-rating !min-h-0 !py-0.5" onClick={chooseReviews} aria-label={`Rated ${reviews?.summary.averageRating?.toFixed(1)} out of 5 from ${reviewCount} reviews. Read reviews.`}><span className="store-pdp-stars" aria-hidden="true"><span className="store-pdp-stars-base">★★★★★</span><span className="store-pdp-stars-fill" style={{ width: `${(reviews?.summary.averageRating ?? 0) * 20}%` }}>★★★★★</span></span></button>}
        </div>
        <div className="order-4 md:contents">
          {chosen && <div className="store-pdp-price"><strong>{rupees(chosen.effectivePricePaise)}</strong>{chosen.compareAtPricePaise && <del>{rupees(chosen.compareAtPricePaise)}</del>}</div>}
          {activeOffer && <div className="store-pdp-offer mt-2 rounded-xl border border-[#D5BCA1] border-l-4 border-l-[#8B5E3C] bg-white px-4 py-2.5 shadow-[0_4px_14px_rgba(37,34,31,0.06)]"><div className="flex flex-wrap items-center gap-2">{activeOffer.discountLabel && <span className="inline-flex items-center rounded-full bg-store-caramel px-2.5 py-0.5 text-xs font-semibold tracking-wide text-white uppercase tabular-nums">{activeOffer.discountLabel}</span>}<span className="text-sm font-semibold text-store-charcoal">{activeOffer.title}</span></div>{offerEndDate && <p className="mt-0.5 text-xs text-[#6B6258]">Valid until {offerEndDate}</p>}</div>}
          <div className="store-pdp-variants"><div className="store-pdp-label-row"><h2 className="store-section-emphasis"><StoreItalicLastWord text={product.variants.length > 1 ? 'Select Your Piece' : 'Your Piece'}/></h2>{chosen && <span>SKU {chosen.sku}</span>}</div><div className="store-variant-options" role="group" aria-label="Variant prices">{product.variants.map(item => <button type="button" key={item.id} className="relative flex flex-col items-center justify-center gap-0.5 text-center px-4 py-2.5" data-stock={item.stockQuantity === 0 ? 'out' : lowStock(item.stockQuantity) ? 'low' : 'in'} aria-label={`${item.sku}, ${rupees(item.effectivePricePaise)}${item.stockQuantity === 0 ? ', out of stock' : ''}`} aria-pressed={item.id === variantId} onClick={() => { setVariantId(item.id); setNotice(''); }}><span className="tabular-nums">{rupees(item.effectivePricePaise)}</span>{item.compareAtPricePaise && <del className="tabular-nums">{rupees(item.compareAtPricePaise)}</del>}</button>)}</div></div>
          {chosen && Array.isArray(chosen.attributes) && chosen.attributes.length > 0 && <div className="store-pdp-feature-preview">{chosen.attributes.filter(item => item.title && item.value).map((item, index) => <span key={`${item.title}-${index}`}><strong>{item.title}:</strong> {item.value}</span>)}</div>}
          {chosen && (() => {
            const stockStatus = stock <= 0 ? 'out' : lowStock(stock) ? 'low' : 'in';
            const stockLabel = stock <= 0 ? 'Out of Stock' : lowStock(stock) ? 'Low Stock' : 'In Stock';
            const stockColor = stockStatus === 'out' ? 'text-[#DC2626]' : stockStatus === 'low' ? 'text-[#B84A39]' : 'text-[#3F6A4A]';
            const dotColor = stockStatus === 'out' ? 'bg-[#DC2626]' : stockStatus === 'low' ? 'bg-[#B84A39]' : 'bg-[#3F6A4A]';
            const hasAttrs = Array.isArray(chosen.attributes) && chosen.attributes.some(item => item.title && item.value);
            return <p className={`${hasAttrs ? 'mt-2' : 'mt-3'} flex items-center gap-2 text-xs sm:text-[15px] font-medium ${stockColor}`} role="status"><span className={`w-2 h-2 rounded-full inline-block shrink-0 ${dotColor}`} aria-hidden="true" /><span>{stockLabel}</span></p>;
          })()}
          <div className="store-pdp-actions"><button type="button" className="store-pdp-button store-pdp-button-primary" disabled={!chosen || stock <= 0 || adding} onClick={() => { if (chosen) void addToCart(chosen); }}><ShoppingBag size={18}/> {adding ? 'Adding…' : 'Add to Cart'}</button>{chosen && stock > 0 ? <Link className="store-pdp-button store-pdp-button-secondary" href={`/checkout?mode=direct&variantId=${encodeURIComponent(chosen.id)}&quantity=1`}>Order Now <ArrowRight size={17}/></Link> : <button type="button" className="store-pdp-button store-pdp-button-secondary" disabled>Order Now <ArrowRight size={17}/></button>}</div>{notice && <p className="store-pdp-notice" role="status">{notice}</p>}
          {similarProducts.length > 0 && product.categories[0] && (
            <section className="hidden lg:block mt-8 pt-6 border-t border-[#AAA093]/30" aria-label="Similar Pieces">
              <p className="store-eyebrow-type text-[#887D70] mb-1">FROM THIS COLLECTION</p>
              <div className="flex items-center justify-between gap-4 mb-3.5 min-w-0">
                <h2 className="store-major-heading store-similar-heading min-w-0 flex-1 pr-0.5 text-[#25221F]">
                  Similar <em className="italic">Pieces</em>
                </h2>
                <Link href={`/categories/${product.categories[0].slug}`} className="inline-flex shrink-0 items-center whitespace-nowrap text-xs sm:text-sm font-medium text-[#8B5E3C] hover:text-[#4C341E] transition-colors">
                  View All
                </Link>
              </div>
              <div
                className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth pt-3 pb-6 px-1.5 -mx-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {similarProducts.map(item => {
                  const thumb = item.primaryImage?.url ?? item.image?.url;
                  const savingPaise = item.compareAtPricePaise !== null && item.minPricePaise !== null
                    ? item.compareAtPricePaise - item.minPricePaise : 0;
                  const badge = item.discountLabel ?? (savingPaise > 0 ? `${rupees(savingPaise)} OFF` : null);
                  return (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      className="w-[156px] xl:w-[168px] shrink-0 snap-start group rounded-2xl overflow-hidden bg-[#FFFFFF] p-0 border border-[#AAA093]/20 shadow-[0_6px_18px_rgba(37,34,31,0.09)] transform-gpu origin-center transition-all duration-300 ease-out hover:scale-[1.03] hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(37,34,31,0.16)] motion-reduce:hover:scale-100 motion-reduce:hover:translate-y-0 no-underline"
                    >
                      <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#E5D6C4]">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.primaryImage?.altText || item.image?.altText || item.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[13px] font-medium text-[#887D70]">Home &amp; Lifestyle</div>
                        )}
                        {badge && (
                          <span className="absolute top-2 left-2 rounded-full bg-[#D5BCA1] px-2 py-0.5 text-[10px] font-bold text-[#25221F] tabular-nums">
                            {badge}
                          </span>
                        )}
                      </div>
                      <div className="px-2.5 py-2">
                        <p title={item.name} aria-label={item.name} className="store-pdp-similar-title text-[11.5px] sm:text-[12px] !font-medium text-[#25221F] !leading-tight group-hover:text-[#8B5E3C] transition-colors">
                          {item.name}
                        </p>
                        {item.minPricePaise !== null && (
                          <div className="mt-1 flex min-w-0 flex-nowrap items-baseline gap-1 whitespace-nowrap overflow-hidden tabular-nums sm:gap-1.5">
                            {item.variantCount > 1 && (
                              <span className="min-w-0 truncate whitespace-nowrap text-[9.5px] sm:text-[10.5px] md:text-[11px] leading-none tracking-tight font-normal text-[#887D70]">
                                Starts from
                              </span>
                            )}
                            <span className="shrink-0 whitespace-nowrap text-[12px] sm:text-[13px] font-semibold leading-none tabular-nums text-[#8B5E3C]">
                              {rupees(item.minPricePaise)}
                            </span>
                            {savingPaise > 0 && item.compareAtPricePaise !== null && (
                              <del className="shrink-0 whitespace-nowrap text-[10px] sm:text-[11px] md:text-[12px] leading-none font-medium tabular-nums text-[#C2413B]">
                                {rupees(item.compareAtPricePaise)}
                              </del>
                            )}
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </section>
    </div>
    <div className="store-pdp-tabs" ref={tabsRef}><div className="store-pdp-tablist" role="tablist" aria-label="Product details" onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); switchTab(tab === 'about' ? 'reviews' : 'about'); } }}><button type="button" role="tab" id="product-tab-about" ref={aboutRef} aria-controls="product-panel-about" aria-selected={tab === 'about'} tabIndex={tab === 'about' ? 0 : -1} onClick={() => setTab('about')}>About</button><button type="button" role="tab" id="product-tab-reviews" ref={reviewsRef} aria-controls="product-panel-reviews" aria-selected={tab === 'reviews'} tabIndex={tab === 'reviews' ? 0 : -1} onClick={() => setTab('reviews')}>Reviews ({reviewCount})</button></div><div role="tabpanel" id={`product-panel-${tab}`} aria-labelledby={`product-tab-${tab}`} tabIndex={0}>{tab === 'about' ? <ProductAboutSection product={product} variant={chosen}/> : <ProductReviewsSection slug={slug} reviews={reviews} loading={reviewsLoading} error={reviewError} onRefresh={() => void loadReviews()} onLoadMore={() => void loadReviews((reviews?.page ?? 1) + 1)}/>}</div></div>
    {similarProducts.length > 0 && product.categories[0] && (
      <section className="lg:hidden mt-10 pt-6 border-t border-[#AAA093]/30 pb-4" aria-label="Similar Pieces">
        <p className="store-eyebrow-type text-[#887D70] mb-1.5">FROM THIS COLLECTION</p>
        <div className="flex items-center justify-between gap-4 mb-4 min-w-0">
          <h2 className="store-major-heading store-similar-heading min-w-0 flex-1 whitespace-nowrap text-[#25221F]">
            Similar <em className="italic">Pieces</em>
          </h2>
          <Link href={`/categories/${product.categories[0].slug}`} className="inline-flex shrink-0 items-center whitespace-nowrap text-xs sm:text-sm font-medium text-[#8B5E3C] hover:text-[#4C341E] transition-colors">
            View All
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {similarProducts.map(item => (
            <div key={item.id} className="w-[48vw] max-w-[210px] shrink-0 snap-start">
              <ProductCard product={item} similar />
            </div>
          ))}
        </div>
      </section>
    )}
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
