import type { Metadata } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { AuthProvider } from '../features/auth/provider';
import { AppFrame } from '../components/app-frame';
import { CartProvider } from '../features/cart/cart-provider';
import { WishlistProvider } from '../features/wishlist/wishlist-provider';
import { InitialSplashLoader } from '../components/initial-splash-loader';
import { PageLoadProvider } from '../components/page-load-context';
import './globals.css';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal'],
  variable: '--font-nav-sans',
  display: 'swap',
});

export const metadata: Metadata = { title: 'Home & Lifestyle', description: 'A thoughtful home starts here.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN" suppressHydrationWarning className={`${manrope.variable} ${cormorantGaramond.variable}`}>
    <head>
      <style dangerouslySetInnerHTML={{ __html: 'html[data-hl-splash-seen="true"] #initial-splash{display:none!important}html:not([data-hl-splash-seen="true"]) body:has(#initial-splash:not(.is-leaving)){overflow:hidden!important}' }} />
      <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('hl_initial_load_done')==='1')document.documentElement.dataset.hlSplashSeen='true'}catch(e){}setTimeout(function(){if(!document.documentElement.dataset.hlSplashSeen){document.documentElement.dataset.hlSplashSeen='true';try{sessionStorage.setItem('hl_initial_load_done','1')}catch(e){}}},6000)" }} />
    </head>
    <body><PageLoadProvider><InitialSplashLoader /><AuthProvider><CartProvider><WishlistProvider><a className="skip" href="#main">Skip to content</a><AppFrame>{children}</AppFrame></WishlistProvider></CartProvider></AuthProvider></PageLoadProvider></body>
  </html>;
}
