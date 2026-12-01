'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Gift, Headphones, Mail, MapPin, Phone, ShieldCheck, Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { PublicStoreConfig } from './use-store-config';
import { EditorialHeading } from '../../components/editorial-heading';

const pillars = [
  { number: '01', title: 'Intentional craft', body: 'Useful pieces with character, chosen for the details you notice every day.' },
  { number: '02', title: 'Tactile materials', body: 'Textures, finishes and forms that make a room feel lived in and loved.' },
  { number: '03', title: 'Everyday rituals', body: 'From morning tea to a slower evening, little objects can make familiar moments feel special.' },
  { number: '04', title: 'Made for India', body: 'A considered edit for the rooms, routines and celebrations we share across India.' },
];
const compactHours = (hours: string) => hours.replace(/Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/g, day => ({ Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed', Thursday: 'Thu', Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun' })[day] ?? day);

export function AboutPage() {
  const [store,setStore] = useState<PublicStoreConfig>();
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState(false);
  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void api<PublicStoreConfig>('store/config').then(setStore).catch(() => setError(true)).finally(() => setLoading(false));
  }, []);
  useEffect(() => { let live = true; void api<PublicStoreConfig>('store/config').then(value => { if (live) setStore(value); }).catch(() => { if (live) setError(true); }).finally(() => { if (live) setLoading(false); }); const refresh = () => load(); window.addEventListener('store:config-updated',refresh); return () => { live = false; window.removeEventListener('store:config-updated',refresh); }; }, [load]);
  const address = store?.publicAddress?.trim();
  const email = store?.supportEmail?.trim();
  const phone = store?.supportPhone?.trim();
  const hasContact = Boolean(address || email || phone);
  const storeName = store?.storeName?.trim() || 'Home & Lifestyle';

  return <div className="store-about">
    <section className="store-about-hero" aria-labelledby="about-title">
      <div className="store-about-intro"><p className="store-kicker">The story so far</p><EditorialHeading as="h1" id="about-title" text="A home that feels a little more you."/><p>We bring together considered home décor, kitchenware and everyday objects for the spaces you call your own. Rooted in India, our edit is about color, texture and the small rituals that make a place feel like home.</p><Link className="store-home-cta" href="/shop">Explore the collection <ArrowRight size={18}/></Link></div>
      <div className="store-about-hero-image"><Image src="/images/home-hero-placeholder.png" alt="Sunlit living room with a sculptural lamp, cushions and a ceramic vase" fill priority sizes="(max-width: 760px) 100vw, 52vw"/></div>
    </section>
    <section className="store-about-section" aria-labelledby="about-philosophy"><div className="store-about-heading"><p className="store-kicker">What guides us</p><EditorialHeading id="about-philosophy" text="Good things, thoughtfully chosen."/></div><div className="store-about-pillars">{pillars.map(pillar=><article key={pillar.number}><span aria-hidden="true">{pillar.number}</span><h3>{pillar.title}</h3><p>{pillar.body}</p></article>)}</div></section>
    <section className="store-about-values" aria-labelledby="about-values-title"><div className="store-about-values-heading"><div className="store-about-values-header-row"><div><p className="store-kicker">A little more to love</p><EditorialHeading id="about-values-title" text={`Why shop with ${storeName}?`}/></div><Link className="store-home-cta" href="/shop">Shop Now <ArrowRight size={17}/></Link></div><p>Curated home décor and kitchenware for everyday Indian living.</p></div><div className="store-about-value-strip" role="region" aria-label="Why shop with us">
      <article><Truck aria-hidden="true"/><h3>Shipping Included</h3><p>Pan-India delivery included in product cost with no hidden shipping fees.</p></article>
      <article><Headphones aria-hidden="true"/><h3>Online Support</h3><p className="tabular-nums">{store?.businessHours?.trim() ? compactHours(store.businessHours.trim()) : 'Dedicated assistance via email & phone.'}</p></article>
      <article><ShieldCheck aria-hidden="true"/><h3>Secure Payments</h3><p>Safe online payments via UPI, cards &amp; netbanking powered by Razorpay.</p></article>
      <article><Gift aria-hidden="true"/><h3>Thoughtful Packaging</h3><p>Protective packaging for fragile pieces, with optional gift wrapping &amp; custom notes.</p></article>
    </div></section>
    <section className="store-about-contact" aria-labelledby="about-contact"><div><p className="store-kicker">Come say hello</p><EditorialHeading id="about-contact" text="Visit & contact us."/><p>Have a question about a piece or your order? We would love to hear from you.</p>{store?.businessHours?.trim()&&<p className="store-about-hours tabular-nums"><strong>Studio hours:</strong> {compactHours(store.businessHours.trim())}</p>}<Link className="store-home-cta" href="/contact">Send a Message <ArrowRight size={17}/></Link></div><div className="store-about-contact-details" aria-live="polite">{loading?<p role="status">Loading store details…</p>:error?<p role="alert">Contact details are temporarily unavailable. <button className="store-about-retry" onClick={load}>Try again</button></p>:hasContact?<>
      {address&&<div className="store-about-contact-item"><MapPin aria-hidden="true" size={21}/><div><h3>Our address</h3><address>{address}</address></div></div>}
      {email&&<div className="store-about-contact-item"><Mail aria-hidden="true" size={21}/><div><h3>Email us</h3><a href={`mailto:${email}`}>{email}</a></div></div>}
      {phone&&<div className="store-about-contact-item"><Phone aria-hidden="true" size={21}/><div><h3>Call us</h3><a href={`tel:${phone.replace(/[^+\d]/g,'')}`}>{phone}</a></div></div>}
    </>:<p>Our contact details are being updated. Please check back soon.</p>}</div></section>
    <section className="store-about-ending" aria-labelledby="about-next"><p className="store-kicker">Find something for your space</p><EditorialHeading id="about-next" text="Make room for something lovely."/><Link className="store-home-cta" href="/shop">Shop all pieces <ArrowRight size={18}/></Link></section>
  </div>;
}
