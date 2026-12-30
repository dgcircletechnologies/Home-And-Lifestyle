'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Coffee,
  Feather,
  Gift,
  Headphones,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useReportPageLoading } from '../../components/page-load-context';
import { BotanicalLeafSvg } from '../../components/storefront-ambient-backdrop';
import type { PublicStoreConfig } from './use-store-config';

const pillars = [
  {
    number: '01',
    title: 'Intentional craft',
    body: 'Useful pieces with character, chosen for the details you notice every day.',
    Icon: Feather,
  },
  {
    number: '02',
    title: 'Tactile materials',
    body: 'Textures, finishes and forms that make a room feel lived in and loved.',
    Icon: Layers,
  },
  {
    number: '03',
    title: 'Everyday rituals',
    body: 'From morning tea to a slower evening, little objects can make familiar moments feel special.',
    Icon: Coffee,
  },
  {
    number: '04',
    title: 'Made for India',
    body: 'A considered edit for the rooms, routines and celebrations we share across India.',
    Icon: MapPin,
  },
];

const compactHours = (hours: string) =>
  hours.replace(
    /Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/g,
    day =>
      ({
        Monday: 'Mon',
        Tuesday: 'Tue',
        Wednesday: 'Wed',
        Thursday: 'Thu',
        Friday: 'Fri',
        Saturday: 'Sat',
        Sunday: 'Sun',
      })[day] ?? day,
  );

function BotanicalShadow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 320"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className ?? ''}`}
    >
      <path
        d="M36 306C54 224 98 148 186 42"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M96 196C52 172 28 134 26 92C68 104 98 136 108 182"
        fill="currentColor"
      />
      <path
        d="M126 154C168 144 206 116 226 78C184 82 148 104 126 140"
        fill="currentColor"
      />
      <path
        d="M72 242C36 228 12 200 6 164C44 172 70 198 78 232"
        fill="currentColor"
      />
      <path
        d="M154 110C132 76 130 40 144 8C172 34 180 72 164 106"
        fill="currentColor"
      />
    </svg>
  );
}

export function AboutPage() {
  const [store, setStore] = useState<PublicStoreConfig>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useReportPageLoading(loading);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    void api<PublicStoreConfig>('store/config')
      .then(setStore)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let live = true;
    void api<PublicStoreConfig>('store/config')
      .then(value => {
        if (live) setStore(value);
      })
      .catch(() => {
        if (live) setError(true);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    const refresh = () => load();
    window.addEventListener('store:config-updated', refresh);
    return () => {
      live = false;
      window.removeEventListener('store:config-updated', refresh);
    };
  }, [load]);

  const address = store?.publicAddress?.trim();
  const email = store?.supportEmail?.trim();
  const phone = store?.supportPhone?.trim();
  const hasContact = Boolean(address || email || phone);
  const storeName = store?.storeName?.trim() || 'Home & Lifestyle';

  return (
    <div className="store-about-v2 w-full min-w-0 overflow-x-hidden bg-store-ivory text-store-charcoal">
      {/* 1. Top Hero Split */}
      <section
        className="relative w-full overflow-hidden bg-store-ivory"
        aria-labelledby="about-title"
      >
        <div className="store-edge-accents pointer-events-none absolute inset-0" aria-hidden="true">
          <BotanicalShadow className="absolute -left-2 -top-4 h-40 w-32 text-store-charcoal opacity-[0.05] sm:-top-6 sm:h-80 sm:w-60 sm:opacity-[0.06]" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-store-caramel/10 blur-3xl"
        />
        <span className="pointer-events-none absolute bottom-10 left-[38%] z-0 hidden h-56 w-44 -rotate-[18deg] select-none text-store-taupe opacity-[0.12] lg:block"><BotanicalLeafSvg /></span>
        <span className="pointer-events-none absolute bottom-16 left-[48%] z-0 hidden h-60 w-48 rotate-[14deg] select-none text-store-charcoal opacity-[0.09] lg:block"><BotanicalLeafSvg /></span>

        <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 px-6 pt-5 pb-6 sm:px-10 sm:pt-7 sm:pb-8 md:px-16 lg:grid-cols-12 lg:items-start lg:gap-12 lg:px-20 lg:pt-7 lg:pb-10">
          <div className="relative z-10 flex flex-col items-start text-left lg:col-span-6">
            <p className="store-eyebrow-type m-0 text-store-charcoal">
              THE STORY SO FAR
            </p>
            <h1
              id="about-title"
              className="store-editorial-title mt-3 mb-5 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.06] tracking-normal text-store-charcoal sm:text-5xl lg:text-[62px]"
            >
              A home that feels a little more{' '}
              <em className="italic text-store-charcoal">you.</em>
            </h1>
            <p className="mb-4 max-w-xl font-[family-name:var(--font-sans)] text-[14px] !leading-[1.45] text-[#887D70] md:mb-7 md:text-base md:!leading-relaxed md:text-store-grey">
              We bring together considered home décor, kitchenware and everyday objects for the
              spaces you call your own. Rooted in India, our edit is about color, texture and
              the small rituals that make a place feel like home.
            </p>
            <Link
              href="/shop"
              className="store-about-pill mt-1 mb-2 inline-flex min-h-10 items-center gap-2 rounded-full bg-store-caramel px-5 py-2.5 text-[13.5px] font-semibold text-white no-underline transition-colors hover:bg-store-caramel-hover md:mt-0 md:mb-0 md:min-h-12 md:gap-2.5 md:px-6 md:py-3 md:text-sm"
            >
              Explore the collection <ArrowRight size={16} className="md:h-[17px] md:w-[17px]" />
            </Link>
          </div>

          <div className="relative z-10 flex justify-center lg:col-span-6 lg:justify-end">
            <div className="relative w-full max-w-[380px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -left-3 z-10 h-3/4 w-3/4 rounded-[46%_54%_42%_58%/55%_44%_56%_45%] bg-store-caramel/18"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 top-5 z-10 h-32 w-32 rounded-full bg-store-beige/70"
              />
              <div className="relative z-10 aspect-[4/4.2] max-h-[360px] w-full overflow-hidden rounded-t-[200px] rounded-b-[28px] border-4 border-store-ivory bg-store-beige shadow-[0_20px_50px_rgba(43,37,32,0.12)] lg:max-h-[400px]">
                <Image
                  src="/images/home-hero-placeholder.png"
                  alt="Sunlit living room with a sculptural lamp, cushions and a ceramic vase"
                  fill
                  priority
                  sizes="(max-width: 1023px) 92vw, 380px"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Gentle SVG wave transition */}
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none block h-8 w-full text-white sm:h-10 lg:h-12"
        >
          <path
            d="M0 32C280 72 560 0 880 34C1120 58 1310 44 1440 18V72H0V32Z"
            fill="currentColor"
          />
        </svg>
      </section>

      {/* 2. WHAT GUIDES US (Pillars 01–04) */}
      <section
        className="relative w-full overflow-hidden border-b border-[#E5D6C4]/60 bg-white py-10 md:py-20"
        aria-labelledby="about-philosophy"
      >
        <div className="store-edge-accents pointer-events-none absolute inset-0" aria-hidden="true">
          <BotanicalShadow className="absolute -right-2 top-6 h-40 w-32 -scale-x-100 text-store-charcoal opacity-[0.045] sm:h-80 sm:w-60 sm:opacity-[0.05]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-10 md:px-16 lg:px-20">
          <div className="max-w-2xl text-left">
            <p className="store-eyebrow-type m-0 text-store-charcoal">
              WHAT GUIDES US
            </p>
            <h2
              id="about-philosophy"
              className="store-major-heading mt-2 mb-0 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-store-charcoal sm:text-4xl lg:text-[46px] md:mt-2.5"
            >
              <StoreItalicLastWord text="Good things, thoughtfully chosen."/>
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:mt-10 md:gap-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-black/10">
            {pillars.map(({ number, title, body, Icon }) => (
              <article
                key={number}
                className="flex flex-col text-left lg:px-6 first:lg:pl-0 last:lg:pr-0"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="hidden font-[family-name:var(--font-sans)] text-xs font-bold tracking-[0.14em] text-store-charcoal tabular-nums md:inline"
                  >
                    {number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex rounded-2xl bg-store-beige p-3.5 text-store-charcoal md:rounded-xl md:p-2.5"
                  >
                    <Icon className="h-7 w-7 md:h-[18px] md:w-[18px]" strokeWidth={1.75} />
                  </span>
                </div>
                <h3 className="store-about-pillar-title mt-3 mb-1 font-[family-name:var(--font-display)] text-xl font-bold leading-snug text-store-charcoal md:mt-5 md:mb-2 md:text-2xl">
                  {title}
                </h3>
                <p className="m-0 font-[family-name:var(--font-sans)] text-[13px] !leading-[1.4] text-[#887D70] md:text-sm md:!leading-relaxed md:text-store-grey">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Why Shop With <Store Name>? (4 Feature Cards) */}
      <section
        className="overflow-hidden bg-[#F4EFE6] py-10 md:bg-[#F3ECE1] md:py-20"
        aria-labelledby="about-values-title"
      >
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 md:px-16 lg:px-20">
          <p className="store-eyebrow-type m-0 text-store-charcoal">
            A LITTLE MORE TO LOVE
          </p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 text-left">
              <h2
                id="about-values-title"
                className="store-major-heading m-0 font-[family-name:var(--font-display)] text-[20px] font-bold leading-[1.2] text-store-charcoal sm:text-2xl md:text-3xl lg:text-[44px]"
              >
                Why Shop With<br className="md:hidden" />{' '}
                <StoreItalicLastWord text={`${storeName}?`} />
              </h2>
            </div>
            <Link
              href="/shop"
              className="store-about-pill inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap self-center rounded-full bg-store-caramel px-3.5 py-2 text-xs font-semibold text-white no-underline transition-colors hover:bg-store-caramel-hover md:min-h-11 md:gap-2 md:px-5 md:py-2.5 md:text-sm"
            >
              Shop Now <ArrowRight size={15} className="md:h-4 md:w-4" />
            </Link>
          </div>
          <p className="mt-2 mb-0 font-[family-name:var(--font-sans)] text-[13px] !leading-[1.4] text-[#887D70] md:mt-3 md:text-base md:!leading-relaxed md:text-store-grey">
            Curated home décor and kitchenware for everyday Indian living.
          </p>

          <div
            className="mt-5 flex snap-x snap-proximity [touch-action:pan-x_pan-y] items-stretch gap-4 overflow-x-auto pb-2 -mx-4 px-4 sm:-mx-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0"
            role="region"
            aria-label="Why shop with us"
          >
            <article className="flex w-[74vw] max-w-[280px] shrink-0 snap-start flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm md:p-6 lg:w-auto lg:max-w-none">
              <Truck size={22} strokeWidth={1.7} className="mb-3 text-store-charcoal md:mb-4" aria-hidden="true" />
              <h3 className="store-about-card-title mb-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-store-charcoal md:mb-2 md:text-xl">
                Shipping Included
              </h3>
              <p className="m-0 font-[family-name:var(--font-sans)] text-[13px] !leading-[1.4] text-[#887D70] md:text-sm md:!leading-relaxed md:text-store-grey">
                Pan-India delivery included in product cost with no hidden shipping fees.
              </p>
            </article>

            <article className="flex w-[74vw] max-w-[280px] shrink-0 snap-start flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm md:p-6 lg:w-auto lg:max-w-none">
              <Headphones size={22} strokeWidth={1.7} className="mb-3 text-store-charcoal md:mb-4" aria-hidden="true" />
              <h3 className="store-about-card-title mb-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-store-charcoal md:mb-2 md:text-xl">
                Online Support
              </h3>
              <p className="m-0 font-[family-name:var(--font-sans)] text-[13px] !leading-[1.4] text-[#887D70] tabular-nums md:text-sm md:!leading-relaxed md:text-store-grey">
                {store?.businessHours?.trim()
                  ? compactHours(store.businessHours.trim())
                  : 'Dedicated assistance via email & phone.'}
              </p>
            </article>

            <article className="flex w-[74vw] max-w-[280px] shrink-0 snap-start flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm md:p-6 lg:w-auto lg:max-w-none">
              <ShieldCheck size={22} strokeWidth={1.7} className="mb-3 text-store-charcoal md:mb-4" aria-hidden="true" />
              <h3 className="store-about-card-title mb-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-store-charcoal md:mb-2 md:text-xl">
                Secure Payments
              </h3>
              <p className="m-0 font-[family-name:var(--font-sans)] text-[13px] !leading-[1.4] text-[#887D70] md:text-sm md:!leading-relaxed md:text-store-grey">
                Safe online payments via UPI, cards &amp; netbanking powered by Razorpay.
              </p>
            </article>

            <article className="flex w-[74vw] max-w-[280px] shrink-0 snap-start flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm md:p-6 lg:w-auto lg:max-w-none">
              <Gift size={22} strokeWidth={1.7} className="mb-3 text-store-charcoal md:mb-4" aria-hidden="true" />
              <h3 className="store-about-card-title mb-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-store-charcoal md:mb-2 md:text-xl">
                Thoughtful Packaging
              </h3>
              <p className="m-0 font-[family-name:var(--font-sans)] text-[13px] !leading-[1.4] text-[#887D70] md:text-sm md:!leading-relaxed md:text-store-grey">
                Protective packaging for fragile pieces, with optional gift wrapping &amp; custom notes.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Visit & contact us. (3-Part Editorial Band) */}
      <section
        className="overflow-hidden bg-store-ivory py-10 lg:py-16"
        aria-labelledby="about-contact"
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-stretch gap-7 px-6 sm:px-10 md:gap-8 md:px-16 lg:grid-cols-[1.05fr_1fr_0.95fr] lg:gap-12 lg:px-20">
          <div className="flex min-w-0 flex-col items-start justify-center text-left">
            <p className="store-eyebrow-type m-0 text-store-charcoal">
              COME SAY HELLO
            </p>
            <h2
              id="about-contact"
              className="store-major-heading mt-2 mb-2 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-store-charcoal sm:text-4xl lg:text-[44px] md:mt-2.5 md:mb-3"
            >
              <StoreItalicLastWord text="Visit & Contact Us."/>
            </h2>
            <p className="m-0 max-w-md font-[family-name:var(--font-sans)] text-[13.5px] !leading-[1.4] text-[#887D70] md:text-base md:!leading-relaxed md:text-store-grey">
              Have a question about a piece or your order? We would love to hear from you.
            </p>
            {store?.businessHours?.trim() && (
              <p className="mt-2.5 mb-0 font-[family-name:var(--font-sans)] text-[13px] leading-[1.4] text-store-charcoal tabular-nums md:mt-3 md:text-sm">
                <strong className="font-semibold">Studio hours:</strong>{' '}
                {compactHours(store.businessHours.trim())}
              </p>
            )}
            <Link
              href="/contact"
              className="store-about-pill btn-primary-gradient mt-4 inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-store-caramel px-5 py-2.5 text-[13.5px] font-semibold text-white no-underline transition-colors hover:bg-store-caramel-hover md:mt-6 md:min-h-11 md:gap-2.5 md:px-9 md:py-4 md:text-[16px]"
            >
              Send a Message <ArrowRight size={16} className="shrink-0 md:h-5 md:w-5" />
            </Link>
          </div>

          <div className="flex items-center justify-center">
            <div className="relative aspect-[4/5] w-full max-h-[500px] overflow-hidden rounded-2xl border border-black/10 bg-store-beige shadow-sm sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px]">
              <Image
                src="/images/auth-interior.png"
                alt="Warm tabletop home decor arrangement"
                fill
                sizes="(max-width: 1023px) 92vw, 33vw"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-center" aria-live="polite">
            {loading ? (
              <p role="status" className="text-sm text-store-grey">
                Loading store details…
              </p>
            ) : error ? (
              <p role="alert" className="text-sm text-[#9b3026]">
                Contact details are temporarily unavailable.{' '}
                <button
                  type="button"
                  onClick={load}
                  className="store-about-retry underline"
                >
                  Try again
                </button>
              </p>
            ) : hasContact ? (
              <div className="divide-y divide-black/10">
                {address && (
                  <div className="py-3 first:pt-0 last:pb-0 md:py-4">
                    <div className="flex items-center gap-2">
                      <MapPin size={15} strokeWidth={1.75} className="shrink-0 text-store-charcoal md:h-4 md:w-4" aria-hidden="true" />
                      <h3 className="m-0 font-[family-name:var(--font-sans)] text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-[#887D70] md:text-xs md:text-store-grey">
                        OUR ADDRESS
                      </h3>
                    </div>
                    <address className="mt-1 pl-6 whitespace-pre-line break-words font-[family-name:var(--font-sans)] text-[14px] not-italic leading-[1.4] text-store-charcoal md:mt-1.5 md:text-[17px] md:leading-relaxed">
                      {address}
                    </address>
                  </div>
                )}
                {email && (
                  <div className="py-3 first:pt-0 last:pb-0 md:py-4">
                    <div className="flex items-center gap-2">
                      <Mail size={15} strokeWidth={1.75} className="shrink-0 text-store-charcoal md:h-4 md:w-4" aria-hidden="true" />
                      <h3 className="m-0 font-[family-name:var(--font-sans)] text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-[#887D70] md:text-xs md:text-store-grey">
                        EMAIL US
                      </h3>
                    </div>
                    <a
                      href={`mailto:${email}`}
                      className="store-about-link mt-1 block pl-6 break-words font-[family-name:var(--font-sans)] text-[14px] font-medium leading-[1.4] text-store-charcoal no-underline hover:text-store-charcoal hover:underline md:mt-1.5 md:text-[17px]"
                    >
                      {email}
                    </a>
                  </div>
                )}
                {phone && (
                  <div className="py-3 first:pt-0 last:pb-0 md:py-4">
                    <div className="flex items-center gap-2">
                      <Phone size={15} strokeWidth={1.75} className="shrink-0 text-store-charcoal md:h-4 md:w-4" aria-hidden="true" />
                      <h3 className="m-0 font-[family-name:var(--font-sans)] text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-[#887D70] md:text-xs md:text-store-grey">
                        CALL US
                      </h3>
                    </div>
                    <a
                      href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                      className="store-about-link mt-1 block pl-6 break-words font-[family-name:var(--font-sans)] text-[14px] font-medium leading-[1.4] text-store-charcoal tabular-nums no-underline hover:text-store-charcoal hover:underline md:mt-1.5 md:text-[17px]"
                    >
                      {phone}
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-store-grey">
                Our contact details are being updated. Please check back soon.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 5. Closing CTA Band */}
      <section
        className="relative w-full overflow-hidden bg-[#F3ECE1] py-12 sm:py-16"
        aria-labelledby="about-next"
      >
        <div className="store-edge-accents pointer-events-none absolute inset-0" aria-hidden="true">
          <BotanicalShadow className="absolute -left-2 bottom-0 hidden h-56 w-44 text-store-charcoal opacity-[0.06] sm:block" />
          <BotanicalShadow className="absolute -right-2 top-0 hidden h-56 w-44 -scale-x-100 text-store-charcoal opacity-[0.09] sm:block" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-4 text-center sm:px-6">
          <p className="store-eyebrow-type m-0 text-store-charcoal">
            FIND SOMETHING FOR YOUR SPACE
          </p>
          <h2
            id="about-next"
            className="store-major-heading mt-2.5 mb-5 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight text-store-charcoal sm:text-4xl lg:text-[46px]"
          >
            <StoreItalicLastWord text="Make Room For Something Lovely."/>
          </h2>
          <Link
            href="/shop"
            className="store-about-pill inline-flex min-h-12 items-center gap-2.5 rounded-full bg-store-caramel px-7 py-3 text-sm font-semibold text-white no-underline transition-colors hover:bg-store-caramel-hover"
          >
            Shop all pieces <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}
