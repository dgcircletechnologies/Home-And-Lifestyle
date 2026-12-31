'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { SocialPlatformIcon, socialPlatformAriaLabel } from './social-icons';
import { useSocialLinks } from '../features/store/use-social-links';
import { useStoreConfig } from '../features/store/use-store-config';

const informationLinks = [
  ['Home', '/'],
  ['Our Story', '/about'],
  ['The Journal', '/blog'],
  ['FAQ', '/faq'],
  ['Privacy Policy', '/privacy-policy'],
  ['Terms & Conditions', '/terms-and-conditions'],
] as const;
const exploreLinks = [
  ['Shop All', '/shop'],
  ['Categories', '/categories'],
  ['New Arrivals', '/shop?collection=new-arrivals'],
] as const;
const accountLinks = [
  ['My Account', '/account'],
  ['Profile Details', '/account/profile'],
  ['Wishlist', '/wishlist'],
  ['Cart', '/cart'],
  ['Checkout', '/checkout'],
  ['Orders & Tracking', '/account/orders'],
  ['Manage Addresses', '/account/addresses'],
] as const;
const connectLinks = [
  ['Contact Us', '/contact'],
  ['Shipping', '/shipping-policy'],
  ['Returns & Cancellation', '/cancellation-and-returns'],
] as const;
const paymentMethods = ['upi', 'visa', 'mastercard', 'rupay'] as const;
type FooterLink = readonly [string, string];

function FooterLinks({ links }: { links: readonly FooterLink[] }) {
  return <ul>{links.map(([label, href]) => <li key={label}>
    <Link href={href} className="group inline-flex items-center gap-[10px] transition-colors">
      <span aria-hidden="true" className="store-footer-link-dot h-1 w-1 shrink-0 rounded-full bg-store-ivory/70 transition-colors group-hover:bg-store-sand" />
      <span className="transition-colors group-hover:text-store-sand">{label}</span>
    </Link>
  </li>)}</ul>;
}

export function StoreFooter() {
  const store = useStoreConfig();
  const socialLinks = useSocialLinks();
  const brand = store?.storeName?.trim() || 'Home & Lifestyle';
  const phone = store?.supportPhone?.trim();
  const email = store?.supportEmail?.trim();
  const address = store?.publicAddress?.trim();

  return <footer className="store-footer mt-0 print:hidden">
    <div className="store-footer-inner">
      <div className="store-footer-columns">
        <nav aria-label="Information footer links" className="store-footer-links store-footer-primary-links">
          <h2>Information</h2>
          <FooterLinks links={informationLinks} />
        </nav>
        <nav aria-label="Explore footer links" className="store-footer-links store-footer-divided">
          <h2>Explore</h2>
          <FooterLinks links={exploreLinks} />
        </nav>
        <nav aria-label="My Account footer links" className="store-footer-links store-footer-divided">
          <h2>My Account</h2>
          <FooterLinks links={accountLinks} />
        </nav>
        <div className="store-footer-connect store-footer-divided">
          <nav aria-label="Connect footer links" className="store-footer-links">
            <h2>Connect</h2>
            <FooterLinks links={connectLinks} />
          </nav>
          {(phone || email || address) && <div className="store-footer-contact">
            {phone && <div className="store-footer-contact-row flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" /><a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="tabular-nums">{phone}</a></div>}
            {email && <div className="store-footer-contact-row flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" /><a href={`mailto:${email}`}>{email}</a></div>}
            {address && <div className="store-footer-contact-row flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" /><address>{address}</address></div>}
          </div>}
          {socialLinks.length > 0 && (
            <div className="store-footer-social" aria-label="Follow us on social media">
              <span className="mb-3 block text-[13px] font-semibold uppercase tracking-[0.14em] text-store-ivory/75">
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
          <div className="store-footer-payments" aria-label="Payment methods">
            {paymentMethods.map(method => <span className="store-footer-payment-card" key={method}>
              <Image src={`/images/payments/${method}.png`} alt={method === 'upi' ? 'UPI' : method === 'visa' ? 'Visa' : method === 'rupay' ? 'RuPay' : 'Mastercard'} width={44} height={22} />
            </span>)}
          </div>
        </div>
      </div>
      <div className="store-footer-bottom">
        <span className="store-footer-monogram" aria-label="Home and Lifestyle monogram">H&amp;L.</span>
        <span className="store-footer-copyright">© 2026 {brand}. All rights reserved.</span>
      </div>
    </div>
    <div className="store-footer-wordmark" aria-hidden="true"><span>{brand}</span></div>
  </footer>;
}
