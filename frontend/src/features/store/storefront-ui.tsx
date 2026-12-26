'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { WishlistHeartButton } from '../wishlist/wishlist-heart-button';
import { SectionAmbientAccents } from '../../components/storefront-ambient-backdrop';
import { CategoryOfferSunburst } from './category-offer-sunburst';
import { EditorialSectionHeading } from './editorial-section-heading';
import { categoryHref, productHref, rupees, type StoreCategory, type StoreProduct } from './catalog';
export function formatProductRating(product: Pick<StoreProduct, 'averageRating' | 'rating' | 'avgRating' | 'reviewCount'>): string | null {
  const raw = product.averageRating ?? product.avgRating ?? product.rating;
  if (raw === null || raw === undefined) return null;
  const numeric = Number(raw);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  if (product.reviewCount !== null && product.reviewCount !== undefined && Number(product.reviewCount) <= 0) return null;
  return numeric.toFixed(1);
}

export function ProductRatingBadge({ product, className = '' }: { product: Pick<StoreProduct, 'averageRating' | 'rating' | 'avgRating' | 'reviewCount'>; className?: string }) {
  const label = formatProductRating(product);
  if (!label) return null;
  return (
    <span
      className={`md:hidden absolute bottom-2 left-2 z-10 inline-flex items-center gap-0.5 rounded-md bg-[#008900] px-1.5 py-0.5 text-[11px] font-bold leading-none text-white shadow-sm tabular-nums ${className}`}
      aria-label={`Rated ${label} out of 5`}
    >
      <span>{label}</span>
      <Star className="h-2.5 w-2.5 fill-white text-white" aria-hidden="true" />
    </span>
  );
}

export function StorePrice({
  pricePaise,
  compareAtPricePaise,
  startsFrom = false,
  variant = 'card',
  centered = false,
}: {
  pricePaise: number | null;
  compareAtPricePaise?: number | null;
  startsFrom?: boolean;
  variant?: 'card' | 'hero';
  centered?: boolean;
}) {
  if (pricePaise === null) {
    return <span className={variant === 'card' ? 'text-sm font-medium' : undefined}>Price on request</span>;
  }
  const hasDiscount = compareAtPricePaise !== null && compareAtPricePaise !== undefined && compareAtPricePaise > pricePaise;
  const prefixClass = variant === 'hero'
    ? 'store-price-prefix text-sm sm:text-base font-normal text-store-ivory/80'
    : 'store-price-prefix min-w-0 truncate whitespace-nowrap text-[11px] md:text-[12.5px] leading-none tracking-tight font-normal text-[#887D70]';
  const amountClass = variant === 'hero'
    ? 'store-price-amount text-xl sm:text-2xl font-semibold tabular-nums text-store-ivory whitespace-nowrap'
    : 'store-price-amount shrink-0 whitespace-nowrap text-[13px] md:text-[18px] lg:text-[20px] font-bold leading-none tabular-nums text-store-caramel';
  const delClass = variant === 'hero'
    ? 'shrink-0 tabular-nums whitespace-nowrap'
    : 'shrink-0 whitespace-nowrap text-[11px] md:text-[13px] leading-none font-medium tabular-nums';

  return (
    <>
      <span className={`inline-flex items-baseline ${variant === 'card' ? 'min-w-0 flex-nowrap gap-1 whitespace-nowrap sm:gap-1.5' : 'flex-wrap gap-1.5'}${centered ? ' justify-center' : ''}`}>
        {startsFrom && <span className={prefixClass}>Starts from</span>}
        <span className={amountClass}>{rupees(pricePaise)}</span>
      </span>
      {hasDiscount && <del className={delClass}>{rupees(compareAtPricePaise)}</del>}
    </>
  );
}

export function StorePhoto({url,alt,priority=false}:{url:string|null|undefined;alt:string;priority?:boolean}) { const [failed,setFailed]=useState(false); return url&&!failed?<img src={url} alt={alt} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined} onError={()=>setFailed(true)}/>:<div className="store-image-fallback" role="img" aria-label={`No image for ${alt}`}>Home &amp; Lifestyle</div>; }
export function ProductImage({product,priority=false}:{product:StoreProduct;priority?:boolean}) { return <StorePhoto url={product.image?.url} alt={product.image?.altText||product.name} priority={priority}/>; }
export function ProductCard({product,shop=false,video=false,similar=false}:{product:StoreProduct;shop?:boolean;video?:boolean;similar?:boolean}) {
  const heart=<WishlistHeartButton productId={product.id} name={product.name} className="store-wishlist-heart-card" />;
  const [motionAllowed,setMotionAllowed]=useState(false); const videoRef=useRef<HTMLVideoElement>(null);
  useEffect(()=>{ if(!video)return; const media=window.matchMedia('(prefers-reduced-motion: reduce)'); const sync=()=>setMotionAllowed(!media.matches);sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync); },[video]);
  useEffect(()=>{ if(!videoRef.current)return; if(motionAllowed) void videoRef.current.play().catch(()=>undefined); else videoRef.current.pause(); },[motionAllowed]);
  const savingPaise = product.compareAtPricePaise !== null && product.minPricePaise !== null
    ? product.compareAtPricePaise - product.minPricePaise : 0;
  const offerRibbonLabel = product.discountLabel ?? (savingPaise > 0 ? `${rupees(savingPaise)} OFF` : null);
  if (video && product.videoUrl) return <article className="store-product-card store-motion-card flex flex-col shrink-0 overflow-hidden rounded-2xl bg-[#FFFFFF] p-0">
    <div className="store-product-media relative w-full overflow-hidden rounded-t-2xl"><Link className="store-motion-media relative w-full overflow-hidden rounded-t-2xl bg-[#E5D6C4]" href={productHref(product)}>
      <video ref={videoRef} src={product.videoUrl} poster={product.primaryImage?.url ?? product.image?.url ?? undefined} autoPlay={motionAllowed} muted loop playsInline preload="metadata" aria-label={`${product.name} product video`}/>
      {offerRibbonLabel && <span className="store-offer-ribbon"><span className="store-offer-ribbon-surface">{offerRibbonLabel}</span></span>}
    </Link>{heart}<ProductRatingBadge product={product} /></div>
    <Link className="store-motion-thumb" href={productHref(product)} aria-label={`View ${product.name}`}><StorePhoto url={product.primaryImage?.url ?? product.image?.url} alt=""/></Link>
    <div className="store-motion-copy flex flex-col gap-0.5">
      <Link href={productHref(product)} className="store-product-name truncate block text-[13px] md:text-[1.125rem] font-semibold leading-tight md:leading-snug" title={product.name}>{product.name}</Link>
      <div className="store-price store-product-price-row flex min-w-0 flex-nowrap items-baseline gap-1 whitespace-nowrap overflow-hidden tabular-nums md:gap-1.5"><StorePrice pricePaise={product.minPricePaise} compareAtPricePaise={savingPaise > 0 ? product.compareAtPricePaise : null} startsFrom={product.variantCount > 1} centered/></div>
    </div>
  </article>;
  return <article className={`store-product-card flex flex-col h-full overflow-hidden rounded-2xl bg-[#FFFFFF] p-0${similar ? ' store-product-card-similar' : ''}`}>
    <div className="store-product-media relative w-full overflow-hidden rounded-t-2xl"><Link className="store-product-photo relative w-full overflow-hidden rounded-t-2xl bg-[#E5D6C4]" href={productHref(product)}>
      {video && product.videoUrl ? <><ProductImage product={product}/><video ref={videoRef} src={product.videoUrl} poster={product.primaryImage?.url ?? product.image?.url ?? undefined} autoPlay={motionAllowed} muted loop playsInline preload="metadata" aria-label={`${product.name} product video`} className="store-motion-video"/></> : <ProductImage product={product}/>}
      {offerRibbonLabel && <span className="store-offer-ribbon"><span className="store-offer-ribbon-surface">{offerRibbonLabel}</span></span>}
      {shop && !product.available && <span className="store-stock-overlay"><strong>Out of stock</strong></span>}
      {!video && (product.secondaryImage ?? product.images?.[1]) && <img className="store-product-alt" src={(product.secondaryImage ?? product.images[1]).url} alt="" loading="lazy"/>}
    </Link>{heart}<ProductRatingBadge product={product} /></div>
    <div className="store-product-copy flex flex-1 flex-col gap-1 px-2.5 py-3 md:p-4">
      {!similar && <p className="store-product-category text-[10px] md:text-[.775rem] leading-tight">{product.categories[0]?.name??'The collection'}</p>}
      <Link href={productHref(product)} className="store-product-name mt-0.5 mb-0.5 md:my-0 truncate block text-[13px] md:text-[1.125rem] font-semibold leading-tight md:leading-snug" title={product.name}>{product.name}</Link>
      <div className="store-price store-product-price-row flex min-w-0 flex-nowrap items-baseline gap-1 whitespace-nowrap overflow-hidden tabular-nums md:gap-1.5"><StorePrice pricePaise={product.minPricePaise} compareAtPricePaise={savingPaise > 0 ? product.compareAtPricePaise : null} startsFrom={product.variantCount > 1}/></div>
      {!product.available && <p className="store-product-unavailable text-[11px] md:text-sm leading-tight">Sold out</p>}
      {!similar && <Link className="store-product-view mt-auto pt-1 md:mt-2 md:pt-0 text-[11px] md:text-[.875rem] leading-tight" href={productHref(product)}>View piece <ArrowRight size={13} className="md:w-[15px] md:h-[15px]"/></Link>}
    </div>
  </article>;
}
export function CategoryTile({category,offerLabel,showCta=true,homeMobileGrid=false}:{category:StoreCategory;offerLabel?:string;showCta?:boolean;homeMobileGrid?:boolean}) {
  return <Link className={`store-category-tile rounded-xl overflow-hidden${homeMobileGrid?' store-category-home-grid-card':''}`} href={categoryHref(category)}>
    {homeMobileGrid && <div className="store-category-mobile-card">
      <div className="store-category-mobile-photo">
        <StorePhoto url={category.primaryImage?.url ?? category.image?.url} alt=""/>
        {offerLabel && <span className="store-category-offer-badge">{offerLabel}</span>}
      </div>
      <div className="store-category-mobile-label"><span>{category.name}</span></div>
    </div>}
    <div className="store-category-photo aspect-[3/4]">
      <StorePhoto url={category.primaryImage?.url ?? category.image?.url} alt={category.name}/>
      {category.secondaryImage && <img className="store-category-alt" src={category.secondaryImage.url} alt="" loading="lazy"/>}
      {offerLabel && <span className="store-category-offer-badge">{offerLabel}</span>}
      <div className="store-category-scrim" aria-hidden="true"/>
      <div className={`store-category-content ${showCta?'':'store-category-content-no-cta'}`}>
        <h3 className="store-category-name font-sans font-bold text-[22px] sm:text-[24px] text-white text-center">{category.name}</h3>
        {showCta && <span className="store-category-shop-btn mt-2.5 mb-5 inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 font-sans text-[13px] sm:text-[14px] font-bold uppercase tracking-wider text-store-charcoal shadow-sm">SHOP NOW</span>}
      </div>
    </div>
  </Link>;
}

export function HomeProductSection({
  id,
  className,
  kicker,
  lead,
  emphasis,
  badge,
  ctaHref,
  ctaLabel,
  products,
  emptyMessage,
  accentVariant = 0,
  bandTone,
}: {
  id: string;
  className: string;
  kicker: string;
  lead: string;
  emphasis: string;
  badge?: string;
  ctaHref: string;
  ctaLabel: string;
  products: StoreProduct[];
  emptyMessage?: string;
  accentVariant?: number;
  bandTone?: 'cream' | 'peach' | 'sage';
}) {
  const bandClass = bandTone === 'peach' ? 'store-band-peach' : bandTone === 'sage' ? 'store-band-sage' : bandTone === 'cream' ? 'store-band-cream' : '';
  const title = `${lead} ${emphasis}`;
  return (
    <section className={`${bandClass ? `${bandClass} ` : ''}relative w-full overflow-hidden`} aria-labelledby={id}>
      <SectionAmbientAccents variant={accentVariant} />
      <div className={`store-section relative z-10 mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8 ${className}`}>
        <div className="mb-1"><p className="store-kicker">{kicker}</p></div>
        <div className={`store-section-heading flex flex-wrap items-center justify-between gap-x-3 gap-y-2${badge ? ' md:overflow-visible md:py-2' : ''}`}>
          <div className={`min-w-0 flex-1 overflow-visible pr-2${badge ? ' md:flex md:items-center md:gap-3' : ''}`}>
            {badge ? (
              <>
                <EditorialSectionHeading id={id} lead={lead} emphasis={emphasis} className="min-w-0" style={{ lineHeight: 1.15, margin: 0, paddingTop: 0, paddingBottom: 0 }} />
                <CategoryOfferSunburst label={badge} />
              </>
            ) : (
              <EditorialSectionHeading id={id} lead={lead} emphasis={emphasis} />
            )}
          </div>
          <Link href={ctaHref} className="store-text-link store-home-cta store-home-section-cta shrink-0 whitespace-nowrap">
            {ctaLabel} <ArrowRight size={17} />
          </Link>
        </div>
        {products.length ? (
          <div className="store-product-grid" role="region" aria-label={title} tabIndex={0}>
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : emptyMessage ? (
          <p className="store-no-products">{emptyMessage}</p>
        ) : null}
      </div>
    </section>
  );
}
