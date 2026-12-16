import type { Metadata } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { AuthProvider } from '../features/auth/provider';
import { AppFrame } from '../components/app-frame';
import { CartProvider } from '../features/cart/cart-provider';
import { WishlistProvider } from '../features/wishlist/wishlist-provider';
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
  return <html lang="en-IN" className={`${manrope.variable} ${cormorantGaramond.variable}`}><body><AuthProvider><CartProvider><WishlistProvider><a className="skip" href="#main">Skip to content</a><AppFrame>{children}</AppFrame></WishlistProvider></CartProvider></AuthProvider></body></html>;
}
