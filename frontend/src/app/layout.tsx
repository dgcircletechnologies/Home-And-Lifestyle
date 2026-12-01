import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '../features/auth/provider';
import { AppFrame } from '../components/app-frame';
import { CartProvider } from '../features/cart/cart-provider';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-nav-sans',
  display: 'swap',
});

export const metadata: Metadata = { title: 'Home & Lifestyle', description: 'A thoughtful home starts here.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN" className={plusJakartaSans.variable}><body><AuthProvider><CartProvider><a className="skip" href="#main">Skip to content</a><AppFrame>{children}</AppFrame></CartProvider></AuthProvider></body></html>;
}
