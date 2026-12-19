'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { catalog, productHref, type StoreHome } from './catalog';
import { CategoryTile, HomeProductSection, ProductCard, ProductImage } from './storefront-ui';
import { HomeOffersStrip, offerBadge } from './home-offers';
import { HomeHeroCarousel } from './home-hero-carousel';
import { NewsletterSection } from './newsletter-section';
import { HomeJournalSection } from './home-journal-section';
import { EditorialSectionHeading } from './editorial-section-heading';
import { SectionAmbientAccents } from '../../components/storefront-ambient-backdrop';
import { BrandedLoader } from '../../components/branded-loader';
import { saveCachedArrivalImages } from './loading-arrivals-cache';

let initialHomeLoaded = false;

export function Homepage() {
  const [data,setData]=useState<StoreHome>(),[loading,setLoading]=useState(true),[error,setError]=useState('');
  const [showBrandedLoader,setShowBrandedLoader]=useState(!initialHomeLoaded);
  const load=useCallback(()=>{setLoading(true);setError('');catalog.home().then(value=>{setData(value);saveCachedArrivalImages(value.latest.length?value.latest:value.featured)}).catch(()=>setError('The shop could not load. Please try again.')).finally(()=>{initialHomeLoaded=true;setLoading(false);setShowBrandedLoader(false)})},[]);
  useEffect(()=>{let live=true;catalog.home().then(value=>{if(live){setData(value);saveCachedArrivalImages(value.latest.length?value.latest:value.featured)}}).catch(()=>{if(live)setError('The shop could not load. Please try again.')}).finally(()=>{initialHomeLoaded=true;if(live){setLoading(false);setShowBrandedLoader(false)}});return()=>{live=false}},[]);
  if(loading)return <div className="store-home store-home-loading" role="status"><BrandedLoader visible={showBrandedLoader}/><div className="store-hero-skeleton"/><div className="store-section"><p>Preparing the shop…</p></div></div>;
  if(error)return <div className="store-home store-empty"><BrandedLoader visible={false}/><h1>We could not open the shop.</h1><p>{error}</p><button className="store-home-cta" onClick={load}>Try again</button></div>;
  if(!data)return <BrandedLoader visible={false}/>;
  const categories=data.categories.filter(c=>!c.parentId).slice(0,6);
  const products=(data.featured.length?data.featured:data.latest).slice(0,4);
  const edit=data.collections.find(item=>!/gift/i.test(item.name));
  const giftingCollection=data.collections.find(item=>/gift/i.test(item.name));
  const giftProducts=data.giftable.length?data.giftable:giftingCollection?.products??[];
  const giftingHref=giftingCollection?`/collections/${giftingCollection.slug}`:'/shop?giftable=true';
  const categoryRows=data.categories.filter(category=>category.showOnHomePage===true).map(category=>({category,products:data.categoryRows?.find(row=>row.slug===category.slug)?.products??[]})).filter(row=>row.products.length);
  const offers=data.offers??[];
  const categoryOffers=new Map(offers.filter(offer=>offer.targetType==='CATEGORY').map(offer=>[offer.targetId,offer]));
  return <div className="store-home"><BrandedLoader visible={showBrandedLoader}/><HomeHeroCarousel products={data.heroProducts ?? data.latest.filter(product => product.primaryImage ?? product.image).slice(0,4)}/>
    <HomeOffersStrip offers={offers}/>
    {categories.length>0&&<section className="store-band-cream relative w-full overflow-hidden" aria-labelledby="categories-title"><SectionAmbientAccents variant={0}/><div className="store-section mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8 store-categories relative z-10"><div className="mb-1"><p className="store-kicker">Find your corner</p></div><div className="store-section-heading flex flex-wrap items-center justify-between gap-x-3 gap-y-2"><div className="min-w-0 flex-1"><EditorialSectionHeading id="categories-title" lead="Shop by" emphasis="Category" /></div><Link href="/categories" className="store-text-link store-home-cta store-home-section-cta shrink-0 whitespace-nowrap"><span className="md:hidden">Explore</span><span className="hidden md:inline">Explore all categories</span> <ArrowRight size={17}/></Link></div><div className="store-category-grid" role="region" aria-label="Shop By Category cards" tabIndex={0}>{categories.map(category=><CategoryTile key={category.id} category={category} homeMobileGrid offerLabel={categoryOffers.get(category.id)?offerBadge(categoryOffers.get(category.id)!):undefined}/>)}</div></div></section>}
    {Boolean(data.videoProducts?.length)&&<section className="store-band-peach relative w-full overflow-hidden" aria-labelledby="motion-title"><SectionAmbientAccents variant={1}/><div className="store-section mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8 store-motion relative z-10"><div className="mb-1"><p className="store-kicker">See it in your space</p></div><div className="store-section-heading flex flex-wrap items-center justify-between gap-x-3 gap-y-2"><div className="min-w-0 flex-1"><EditorialSectionHeading id="motion-title" lead="Shop in" emphasis="Motion" /></div><Link href="/shop" className="store-text-link store-home-cta store-home-section-cta shrink-0 whitespace-nowrap">Shop All <ArrowRight size={17}/></Link></div><div className="store-product-grid" role="region" aria-label="Shop In Motion products" tabIndex={0}>{data.videoProducts!.map(product=><ProductCard key={product.id} product={product} video/>)}</div></div></section>}
    <HomeProductSection id="arrivals-title" className="store-arrivals" kicker="The current edit" lead="Featured" emphasis="Pieces" ctaHref="/shop" ctaLabel="Shop Featured" products={products} accentVariant={2} bandTone="cream" emptyMessage="Pieces are on their way. Browse the categories above for inspiration."/>
    {edit?.products?.[0]?.image && <section className="store-band-sage relative w-full overflow-hidden" aria-labelledby="edit-title">
      <div className="store-section mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8 store-edit relative z-10">
        <div className="store-edit-card">
          <div className="store-edit-art"><ProductImage product={edit.products[0]} /></div>
          <div className="store-edit-copy flex flex-col items-start justify-center">
            <p className="store-kicker mb-1">{edit.name}</p>
            <div className="store-section-heading store-edit-heading-row flex w-full items-center justify-between gap-3">
              <div className="min-w-0 flex-1"><EditorialSectionHeading id="edit-title" lead="Shop the" emphasis="Edit" /></div>
              <Link className="store-cta store-home-cta store-home-section-cta store-edit-cta-mobile shrink-0" href={`/collections/${edit.slug}`} aria-label="Explore the collections">Explore <ArrowRight size={18} /></Link>
            </div>
            <p className="mt-3">Quiet shapes and vivid accents for a room that feels unmistakably yours.</p>
            <Link className="store-cta store-home-cta store-edit-cta-desktop" href={`/collections/${edit.slug}`} aria-label="Explore the collections">Explore <ArrowRight size={18} /></Link>
          </div>
        </div>
      </div>
    </section>}
    {categoryRows.map(({category,products}, idx)=>{ const cycle: ('peach' | 'cream' | 'sage')[] = ['peach', 'cream', 'sage', 'cream']; return <HomeProductSection key={category.id} id={`home-category-${category.id}`} className="store-home-category-row" kicker="Explore the collection" lead="Shop" emphasis={category.name} badge={categoryOffers.get(category.id)?offerBadge(categoryOffers.get(category.id)!):undefined} ctaHref={`/categories/${category.slug}`} ctaLabel="Shop All" products={products} accentVariant={idx + 3} bandTone={cycle[idx % cycle.length]}/>; })}
    {giftProducts.length > 0 && <section className="store-band-peach relative w-full overflow-hidden" aria-labelledby="gifting-title">
      <SectionAmbientAccents variant={1} />
      <div className="store-section store-gifting relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-3 sm:px-5 lg:grid-cols-2 lg:gap-12 lg:px-8">
        <div className="flex min-w-0 flex-col items-start justify-center text-left">
          <p className="store-kicker mb-1">Giftable finds</p>
          <EditorialSectionHeading id="gifting-title" lead="A Thoughtful" emphasis="Gesture" />
          <p>A good gift feels personal. Discover pieces selected for giving, from small accents to everyday favorites.</p>
          <Link className="store-text-link store-home-cta store-home-section-cta mt-6 whitespace-nowrap" href={giftingHref}>Shop Gifts <ArrowRight size={17} /></Link>
        </div>
        <div className="store-gifting-pieces">{giftProducts.slice(0, 2).map(product => <Link href={productHref(product)} key={product.id}><ProductImage product={product} /><span>{product.name}</span></Link>)}</div>
      </div>
    </section>}
    <NewsletterSection />
    <HomeJournalSection />
  </div>;
}
