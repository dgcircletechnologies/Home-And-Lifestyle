'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { catalog, productHref, type StoreHome } from './catalog';
import { CategoryTile, HomeProductSection, ProductCard, ProductImage } from './storefront-ui';
import { HomeOffersStrip, offerBadge } from './home-offers';
import { HomeHeroCarousel } from './home-hero-carousel';
import { EditorialHeroCarousel } from './editorial-hero-carousel';
import { NewsletterSection } from './newsletter-section';
import { HomeJournalSection } from './home-journal-section';
import { HomeFaqSection } from './home-faq-section';
import { EditorialSectionHeading } from './editorial-section-heading';
import { SectionAmbientAccents } from '../../components/storefront-ambient-backdrop';
import { BrandedLoader } from '../../components/branded-loader';
import { useReportPageLoading } from '../../components/page-load-context';
import { saveCachedArrivalImages } from './loading-arrivals-cache';

export function Homepage() {
  const [data,setData]=useState<StoreHome>(),[loading,setLoading]=useState(true),[error,setError]=useState('');
  const [retrying,setRetrying]=useState(false);
  useReportPageLoading(loading);
  const load=useCallback(()=>{setRetrying(true);setLoading(true);setError('');catalog.home().then(value=>{setData(value);saveCachedArrivalImages(value.latest.length?value.latest:value.featured)}).catch(()=>setError('The shop could not load. Please try again.')).finally(()=>{setLoading(false);setRetrying(false)})},[]);
  useEffect(()=>{let live=true;catalog.home().then(value=>{if(live){setData(value);saveCachedArrivalImages(value.latest.length?value.latest:value.featured)}}).catch(()=>{if(live)setError('The shop could not load. Please try again.')}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[]);
  if(loading)return retrying ? <BrandedLoader fullScreen/> : <div className="store-home min-h-screen" aria-hidden="true"/>;
  if(error)return <div className="store-home store-empty"><h1 className="store-editorial-title"><StoreItalicLastWord text="We Could Not Open The Shop."/></h1><p>{error}</p><button className="store-home-cta" onClick={load}>Try again</button></div>;
  if(!data)return <div className="store-home min-h-screen" aria-hidden="true"/>;
  const categories=data.categories.filter(c=>!c.parentId).slice(0,6);
  const products=(data.featured.length?data.featured:data.latest).slice(0,4);
  const edit=data.collections.find(item=>!/gift/i.test(item.name));
  const giftingCollection=data.collections.find(item=>/gift/i.test(item.name));
  const giftProducts=data.giftable.length?data.giftable:giftingCollection?.products??[];
  const giftingHref=giftingCollection?`/collections/${giftingCollection.slug}`:'/shop?giftable=true';
  const categoryRows=data.categories.filter(category=>category.showOnHomePage===true).map(category=>({category,products:data.categoryRows?.find(row=>row.slug===category.slug)?.products??[]})).filter(row=>row.products.length);
  const offers=data.offers??[];
  const categoryOffers=new Map(offers.filter(offer=>offer.targetType==='CATEGORY').map(offer=>[offer.targetId,offer]));
  type BandTone = 'cream' | 'peach';
  const flipTone = (tone: BandTone): BandTone => (tone === 'cream' ? 'peach' : 'cream');
  const bandClass = (tone: BandTone) => (tone === 'peach' ? 'store-band-peach' : 'store-band-cream');
  const hasCategories = categories.length > 0;
  const hasMotion = Boolean(data.videoProducts?.length);
  const editProduct = edit?.products?.[0];
  const hasEdit = Boolean(edit && editProduct?.image);
  // Hero is Warm Ivory (#F4EFE6); Offers is Sand (#D5BCA1). Alternate Band A (#F4EFE6) and Band B (#E5D6C4) from there.
  let currentTone: BandTone = offers.length > 0 ? 'peach' : 'cream';
  const categoriesTone: BandTone = hasCategories ? (currentTone = flipTone(currentTone)) : currentTone;
  const motionTone: BandTone = hasMotion ? (currentTone = flipTone(currentTone)) : currentTone;
  const featuredTone: BandTone = (currentTone = flipTone(currentTone));
  if (hasEdit) currentTone = flipTone(currentTone);
  const categoryRowTones: BandTone[] = categoryRows.map(() => (currentTone = flipTone(currentTone)));
  const giftingTone: BandTone = giftProducts.length > 0 ? (currentTone = flipTone(currentTone)) : currentTone;
  return <div className="store-home">{data.heroSlides?.length ? <EditorialHeroCarousel slides={data.heroSlides}/> : <HomeHeroCarousel products={data.heroProducts ?? data.latest.filter(product => product.primaryImage ?? product.image).slice(0,4)}/>}
    <HomeOffersStrip offers={offers}/>
    {hasCategories&&<section className={`${bandClass(categoriesTone)} relative w-full overflow-hidden`} aria-labelledby="categories-title"><SectionAmbientAccents variant={0}/><div className="store-section mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8 store-categories relative z-10"><div className="mb-1"><p className="store-kicker">Find your corner</p></div><div className="store-section-heading flex flex-wrap items-center justify-between gap-x-3 gap-y-2"><div className="min-w-0 flex-1"><EditorialSectionHeading id="categories-title" lead="Shop By" emphasis="Category" /></div><Link href="/categories" className="store-text-link store-home-cta store-home-section-cta shrink-0 whitespace-nowrap"><span className="md:hidden">Explore</span><span className="hidden md:inline">Explore all categories</span> <ArrowRight size={17}/></Link></div><div className="store-category-grid" role="region" aria-label="Shop By Category cards" tabIndex={0}>{categories.map(category=><CategoryTile key={category.id} category={category} homeMobileGrid offerLabel={categoryOffers.get(category.id)?offerBadge(categoryOffers.get(category.id)!):undefined}/>)}</div></div></section>}
    {hasMotion&&<section className={`${bandClass(motionTone)} relative w-full overflow-hidden`} aria-labelledby="motion-title"><SectionAmbientAccents variant={1}/><div className="store-section mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8 store-motion relative z-10"><div className="mb-1"><p className="store-kicker">See it in your space</p></div><div className="store-section-heading flex flex-wrap items-center justify-between gap-x-3 gap-y-2"><div className="min-w-0 flex-1"><EditorialSectionHeading id="motion-title" lead="Shop In" emphasis="Motion" /></div><Link href="/shop" className="store-text-link store-home-cta store-home-section-cta shrink-0 whitespace-nowrap">Shop All <ArrowRight size={17}/></Link></div><div className="store-product-grid" role="region" aria-label="Shop In Motion products" tabIndex={0}>{data.videoProducts!.map(product=><ProductCard key={product.id} product={product} video/>)}</div></div></section>}
    <HomeProductSection id="arrivals-title" className="store-arrivals" kicker="The current edit" lead="Featured" emphasis="Pieces" ctaHref="/shop" ctaLabel="Shop Featured" products={products} accentVariant={2} bandTone={featuredTone} emptyMessage="Pieces are on their way. Browse the categories above for inspiration."/>
    {edit && editProduct?.image && <section className="relative w-full overflow-hidden bg-[#FAF6F1] px-4 py-6 md:px-6 md:py-10 lg:px-8 lg:py-12" aria-labelledby="edit-title">
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="group relative h-[320px] w-full overflow-hidden rounded-2xl shadow-[0_8px_28px_rgba(37,34,31,0.10)] sm:h-[340px] md:h-[420px] md:rounded-3xl lg:h-[480px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/home-hero-placeholder.png"
            alt="A sunlit living room with a sculptural lamp, cushions, and a ceramic vase"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#25221F]/80 via-[#25221F]/35 to-transparent md:bg-gradient-to-r md:from-[#25221F]/78 md:via-[#25221F]/32 md:to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-end p-5 md:max-w-2xl md:justify-center md:p-10 lg:p-12">
            <p className="m-0 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E5D6C4] md:text-[11px]">{edit.name}</p>
            <EditorialSectionHeading id="edit-title" lead="Shop The" emphasis="Edit" className="!m-0 !mt-1 !text-2xl !leading-tight !text-white md:!text-4xl lg:!text-[42px]" />
            <p className="m-0 mt-1.5 max-w-[260px] font-sans !text-[12px] !leading-[1.35] text-white/90 md:mt-2.5 md:max-w-[440px] md:!text-[13.5px] md:!leading-[1.45]">Quiet shapes and vivid accents for a room that feels unmistakably yours.</p>
            <Link
              className="mt-3.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FAF6F1] px-4 py-2 text-xs font-semibold text-[#25221F] shadow-sm transition-colors hover:bg-white md:mt-5 md:px-5 md:py-2.5 md:text-sm"
              href={`/collections/${edit.slug}`}
              aria-label="Explore the collections"
            >
              Explore <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>}
    {categoryRows.map(({category,products}, idx)=><HomeProductSection key={category.id} id={`home-category-${category.id}`} className="store-home-category-row" kicker="Explore the collection" lead="Shop" emphasis={category.name} badge={categoryOffers.get(category.id)?offerBadge(categoryOffers.get(category.id)!):undefined} ctaHref={`/categories/${category.slug}`} ctaLabel="Shop All" products={products} accentVariant={idx + 3} bandTone={categoryRowTones[idx]}/>)}
    {giftProducts.length > 0 && <section className={`${bandClass(giftingTone)} relative w-full overflow-hidden`} aria-labelledby="gifting-title">
      <SectionAmbientAccents variant={1} />
      <div className="store-section store-gifting relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-3 sm:px-5 lg:grid-cols-2 lg:gap-12 lg:px-8">
        <div className="flex min-w-0 flex-col items-start justify-center text-left">
          <p className="store-kicker mb-1">Giftable finds</p>
          <EditorialSectionHeading id="gifting-title" lead="A Thoughtful" emphasis="Gesture" />
          <p>A good gift feels personal. Discover pieces selected for giving, from small accents to everyday favorites.</p>
          <Link className="store-text-link store-home-cta store-home-section-cta mt-6 whitespace-nowrap" href={giftingHref}>Shop Gifts <ArrowRight size={17} /></Link>
        </div>
        <div className="store-gifting-pieces overflow-visible py-3">{giftProducts.slice(0, 2).map((product, idx) => <Link href={productHref(product)} key={product.id} className="group"><div className={`${idx === 0 ? 'gift-float-a' : 'gift-float-b'} aspect-[4/5] overflow-hidden rounded-[16px] border border-[rgba(36,34,31,0.1)] bg-[#F4EFE6] shadow-[0_10px_28px_rgba(37,34,31,0.12)] transition-shadow duration-400 hover:shadow-[0_18px_42px_rgba(37,34,31,0.20)] group-hover:[animation-play-state:paused]`}><div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.05]"><ProductImage product={product} /></div></div><span>{product.name}</span></Link>)}</div>
      </div>
    </section>}
    <NewsletterSection />
    <HomeJournalSection />
    <HomeFaqSection />
  </div>;
}
