'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin } from 'lucide-react';
import { BotanicalLeafSvg } from './storefront-ambient-backdrop';
import { SocialPlatformIcon, socialPlatformAriaLabel } from './social-icons';
import { useSocialLinks } from '../features/store/use-social-links';
import { useStoreConfig } from '../features/store/use-store-config';

const accountLinks = [
  ['My Account', '/account'],
  ['Order History', '/account/orders'],
  ['Track Orders', '/account/orders'],
  ['Shipping', '/shipping-policy'],
  ['Returns & Cancellation', '/cancellation-and-returns'],
] as const;
const informationLinks = [
  ['Our Story', '/about'],
  ['The Journal', '/blog'],
  ['FAQ', '/faq'],
  ['Privacy Policy', '/privacy-policy'],
  ['Terms & Conditions', '/terms-and-conditions'],
  ['Contact Us', '/contact'],
] as const;
const paymentMethods = ['upi', 'visa', 'mastercard', 'rupay'] as const;

export function StoreFooter() {
  const store = useStoreConfig();
  const socialLinks = useSocialLinks();
  const brand = store?.storeName?.trim() || 'Home & Lifestyle';
  const phone = store?.supportPhone?.trim();
  const email = store?.supportEmail?.trim();
  const address = store?.publicAddress?.trim();

  return <footer className="store-footer">
    <div className="store-edge-accents pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <span className="pointer-events-none absolute -left-2 -top-4 z-0 h-36 w-28 rotate-6 text-store-ivory opacity-[0.10] sm:-top-6 sm:h-56 sm:w-44 sm:opacity-[0.12]"><BotanicalLeafSvg /></span>
      <span className="pointer-events-none absolute -right-2 -bottom-4 z-0 h-36 w-28 -scale-x-100 -rotate-12 text-store-ivory opacity-[0.10] sm:-bottom-6 sm:h-56 sm:w-44 sm:opacity-[0.12]"><BotanicalLeafSvg /></span>
    </div>
    <div className="store-footer-inner">
      <div className="store-footer-columns">
        <div className="store-footer-intro">
          <Link href="/" className="store-footer-brand">{brand}</Link>
          {phone && <div className="store-footer-phone">
            <span>Got Questions? Call us</span>
            <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="tabular-nums">{phone}</a>
          </div>}
          {email && <div className="store-footer-contact-row">
            <Mail size={16} strokeWidth={1.7} aria-hidden="true" />
            <a href={`mailto:${email}`}>{email}</a>
          </div>}
          {address && <div className="store-footer-contact-row">
            <MapPin size={16} strokeWidth={1.7} aria-hidden="true" />
            <address>{address}</address>
          </div>}
          {socialLinks.length > 0 && (
            <div className="mt-5" aria-label="Follow us on social media">
              <span className="mb-3 block text-[11px] font-semibold uppercase tracking-[0.14em] text-store-ivory/75">
                Follow Us
              </span>
              <div className="flex flex-wrap items-center gap-4">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={socialPlatformAriaLabel(link.platform)}
                    className="group inline-flex items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-ivory"
                  >
                    <span className="relative block h-[22px] w-[22px] transition-all duration-200 ease-out group-hover:scale-125 group-focus-visible:scale-125 group-hover:drop-shadow-[0_0_10px_rgba(212,175,55,0.85)] group-focus-visible:drop-shadow-[0_0_10px_rgba(212,175,55,0.85)]">
                      <SocialPlatformIcon platform={link.platform} size={22} className="absolute inset-0 text-[#FFFFFF] opacity-100 transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0" />
                      <SocialPlatformIcon platform={link.platform} size={22} brandColor className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
        <nav aria-label="My Account footer links" className="store-footer-links">
          <strong>My Account</strong>
          <ul>{accountLinks.map(([label, href]) => <li key={label}>
            <Link href={href} className="group inline-flex items-center gap-[10px] transition-colors">
              <span aria-hidden="true" className="store-footer-link-dot h-1 w-1 shrink-0 rounded-full bg-store-ivory/70 transition-colors group-hover:bg-store-sand" />
              <span className="transition-colors group-hover:text-store-sand">{label}</span>
            </Link>
          </li>)}</ul>
        </nav>
        <nav aria-label="Information footer links" className="store-footer-links">
          <strong>Information</strong>
          <ul>{informationLinks.map(([label, href]) => <li key={label}>
            <Link href={href} className="group inline-flex items-center gap-[10px] transition-colors">
              <span aria-hidden="true" className="store-footer-link-dot h-1 w-1 shrink-0 rounded-full bg-store-ivory/70 transition-colors group-hover:bg-store-sand" />
              <span className="transition-colors group-hover:text-store-sand">{label}</span>
            </Link>
          </li>)}</ul>
        </nav>
      </div>
      <div className="store-footer-bottom">
        <span className="store-footer-copyright">© All Rights Reserved | By <span>{brand}.</span></span>
        <div className="store-footer-payments" aria-label="Payment methods">
          {paymentMethods.map(method => <span className="store-footer-payment-card" key={method}>
            <Image src={`/images/payments/${method}.png`} alt={method === 'upi' ? 'UPI' : method === 'visa' ? 'Visa' : method === 'rupay' ? 'RuPay' : 'Mastercard'} width={44} height={22} />
          </span>)}
        </div>
      </div>
    </div>
  </footer>;
}
