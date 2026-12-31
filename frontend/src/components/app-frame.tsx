"use client";

import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { Header } from './header';
import { StoreFooter } from './store-footer';
import { StorefrontAmbientBackdrop } from './storefront-ambient-backdrop';
import { OfferPopupManager } from '../features/store/offer-popup-manager';
import { NavigationLoader } from './navigation-loader';
import { ScrollRestorationManager } from './scroll-restoration';
import { ScrollLockSafetyGuard } from './scroll-lock-safety-guard';
import { FloatingWhatsappButton } from './floating-whatsapp-button';

export function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return <><ScrollLockSafetyGuard />{children}</>;
  const supportPages = ['/shipping-policy', '/cancellation-and-returns', '/privacy-policy', '/terms-and-conditions', '/faq', '/contact', '/newsletter/unsubscribe'];
  const storePage = supportPages.includes(pathname) || pathname === '/' || pathname === '/categories' || pathname === '/shop' || pathname === '/about' || pathname === '/blog' || pathname.startsWith('/blog/') || pathname === '/bag' || pathname === '/cart' || pathname === '/wishlist' || pathname.startsWith('/checkout') || pathname === '/account' || pathname.startsWith('/account/') || pathname === '/login' || pathname === '/register' || pathname === '/signup' || pathname.startsWith('/products/') || pathname.startsWith('/categories/') || pathname.startsWith('/collections/');
  return (
    <div className="public-shell flex min-h-screen flex-col">
      <Suspense fallback={<div className="store-header" aria-hidden="true" />}>
        <Header />
      </Suspense>
      <main id="main" className="flex-1 overflow-x-clip">
        {storePage && pathname !== '/about' && pathname !== '/' && <StorefrontAmbientBackdrop />}
        {children}
      </main>
      {storePage ? <StoreFooter /> : <footer className="h-auto">Home &amp; Lifestyle · A little more you.</footer>}
      <NavigationLoader />
      <ScrollRestorationManager />
      <OfferPopupManager />
      <FloatingWhatsappButton />
      <ScrollLockSafetyGuard />
    </div>
  );
}
