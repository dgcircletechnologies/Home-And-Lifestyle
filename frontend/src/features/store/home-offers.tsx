'use client';
import Link from 'next/link';
import { Sparkles, Tag } from 'lucide-react';
import { categoryHref, rupees, type StoreOffer } from './catalog';
import { EditorialSectionHeading } from './editorial-section-heading';

const percent = (value: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
export const offerBadge = (offer: StoreOffer) => offer.discountType === 'FIXED' ? `${rupees(Math.round(offer.discountValue * 100))} OFF` : `${percent(offer.discountValue)}% OFF`;
export const offerLabel = (offer: StoreOffer) => offer.targetType === 'PRODUCT' || offer.targetType === 'CATEGORY'
  ? `${offer.discountType === 'FIXED' ? rupees(Math.round(offer.discountValue * 100)) : `${percent(offer.discountValue)}%`} off on ${offer.targetName}`
  : `${offer.discountType === 'FIXED' ? `Flat ${rupees(Math.round(offer.discountValue * 100))} off sitewide` : `${percent(offer.discountValue)}% off storewide`}`;
export const offerHref = (offer: StoreOffer) => offer.targetType === 'PRODUCT' ? `/products/${offer.targetSlug}` : offer.targetType === 'CATEGORY' ? categoryHref({ slug: offer.targetSlug }) : '/shop';

function OfferIcon({ offer }: { offer: StoreOffer }) {
  const Icon = offer.discountType === 'PERCENTAGE' ? Sparkles : Tag;
  return <Icon size={18} strokeWidth={2.2} className="shrink-0 text-store-charcoal" aria-hidden="true" />;
}

function Track({ offers, repetitions, copy }: { offers: StoreOffer[]; repetitions: number; copy: number }) {
  return <div className="store-offers-track py-2">{Array.from({ length: repetitions }, (_, repetition) => offers.map(offer => {
    const duplicate = copy > 0 || repetition > 0;
    return <Link key={`${copy}-${repetition}-${offer.id}`} className="store-offer-item" href={offerHref(offer)} aria-hidden={duplicate ? true : undefined} tabIndex={duplicate ? -1 : undefined}><OfferIcon offer={offer} /><span>{offerLabel(offer)}</span></Link>;
  }))}</div>;
}

export function HomeOffersStrip({ offers }: { offers: StoreOffer[] }) {
  if (!offers.length) return null;
  const repetitions = Math.max(2, Math.ceil(4800 / (offers.length * 150)));
  return <section className="store-offers relative w-full px-0" aria-labelledby="home-offers-title"><div className="store-offers-inner w-full"><div className="store-offers-heading px-4 sm:px-6"><span className="store-offers-live relative inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center" aria-hidden="true"><span className="store-offers-live-ping absolute inline-flex h-full w-full rounded-full bg-[linear-gradient(120deg,#D9533F_0%,#C44736_55%,#A33A2C_100%)] opacity-60 animate-ping motion-reduce:animate-none"/><span className="store-offers-live-dot relative inline-flex h-2 w-2 rounded-full bg-[linear-gradient(120deg,#D9533F_0%,#C44736_55%,#A33A2C_100%)]"/></span><EditorialSectionHeading id="home-offers-title" lead="Offers Live" emphasis="Now" className="store-offers-gradient-title" /></div><div className="store-offers-window w-full overflow-x-clip overflow-y-visible"><div className="store-offers-motion" style={{ animationDuration: `${Math.max(40, repetitions * offers.length * 3.2)}s` }}><Track offers={offers} repetitions={repetitions} copy={0}/><Track offers={offers} repetitions={repetitions} copy={1}/></div></div></div></section>;
}
