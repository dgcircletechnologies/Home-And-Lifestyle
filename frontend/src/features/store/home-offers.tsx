'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { categoryHref, rupees, type StoreOffer } from './catalog';

const percent = (value: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
export const offerBadge = (offer: StoreOffer) => offer.discountType === 'FIXED' ? `${rupees(Math.round(offer.discountValue * 100))} OFF` : `${percent(offer.discountValue)}% OFF`;
export const offerLabel = (offer: StoreOffer) => offer.targetType === 'PRODUCT' || offer.targetType === 'CATEGORY'
  ? `${offer.discountType === 'FIXED' ? rupees(Math.round(offer.discountValue * 100)) : `${percent(offer.discountValue)}%`} off on ${offer.targetName}`
  : `${offer.discountType === 'FIXED' ? `Flat ${rupees(Math.round(offer.discountValue * 100))} off sitewide` : `${percent(offer.discountValue)}% off storewide`}`;
export const offerHref = (offer: StoreOffer) => offer.targetType === 'PRODUCT' ? `/products/${offer.targetSlug}` : offer.targetType === 'CATEGORY' ? categoryHref({ slug: offer.targetSlug }) : '/shop';

function Track({ offers, repetitions, copy }: { offers: StoreOffer[]; repetitions: number; copy: number }) {
  return <div className="store-offers-track py-2.5">{Array.from({ length: repetitions }, (_, repetition) => offers.map(offer => {
    const duplicate = copy > 0 || repetition > 0;
    return <Link key={`${copy}-${repetition}-${offer.id}`} className="store-offer-item border border-white/22 bg-white/12 hover:border-white/38 hover:bg-white/18" href={offerHref(offer)} aria-hidden={duplicate ? true : undefined} tabIndex={duplicate ? -1 : undefined}><span className="store-offer-dot" aria-hidden="true"/><span>{offerLabel(offer)}</span><ArrowUpRight size={16} aria-hidden="true"/></Link>;
  }))}</div>;
}

export function HomeOffersStrip({ offers }: { offers: StoreOffer[] }) {
  if (!offers.length) return null;
  const repetitions = Math.max(2, Math.ceil(4800 / (offers.length * 150)));
  return <section className="store-offers relative w-full" aria-labelledby="home-offers-title"><div className="store-offers-inner mx-auto w-full max-w-[1460px] px-4 sm:px-6 lg:px-8"><div className="store-offers-heading"><span className="store-offers-live relative inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center" aria-hidden="true"><span className="store-offers-live-ping absolute inline-flex h-full w-full rounded-full bg-[#354B3D] opacity-60 animate-ping motion-reduce:animate-none"/><span className="store-offers-live-dot relative inline-flex h-2 w-2 rounded-full bg-[#354B3D]"/></span><h2 id="home-offers-title">Offers Live Now</h2></div><div className="store-offers-window overflow-x-clip overflow-y-visible"><div className="store-offers-motion" style={{ animationDuration: `${Math.max(40, repetitions * offers.length * 3.2)}s` }}><Track offers={offers} repetitions={repetitions} copy={0}/><Track offers={offers} repetitions={repetitions} copy={1}/></div></div></div></section>;
}
