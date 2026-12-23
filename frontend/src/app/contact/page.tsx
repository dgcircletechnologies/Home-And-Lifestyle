import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, HelpCircle, Package, RotateCcw, Truck } from 'lucide-react';
import { PolicyPageLayout, PolicySection } from '../../features/store/support/policy-layout';
import { StoreContactDetails } from '../../features/store/support/store-contact-details';
export const metadata: Metadata = { title: 'Contact & Support | Home & Lifestyle', description: 'Find live Home & Lifestyle support contact details and answers to common order questions.' };

const helpfulLinks = [
  { href: '/account/orders', title: 'My Orders', subtitle: 'Track, manage, or review past orders', Icon: Package },
  { href: '/faq', title: 'Frequently Asked Questions', subtitle: 'Quick answers on ordering & care', Icon: HelpCircle },
  { href: '/shipping-policy', title: 'Shipping & Delivery Policy', subtitle: 'Timelines, coverage, and charges', Icon: Truck },
  { href: '/cancellation-and-returns', title: 'Cancellation & Returns', subtitle: 'Easy cancellation & return steps', Icon: RotateCcw },
];

export default function Page() {
  return <PolicyPageLayout eyebrow="We’re here to help" title="Contact & Support" subtitle="A question about a piece, delivery or an order? Get in touch." updated={false}>
    <PolicySection title="Reach Us"><StoreContactDetails showHours /><p>For order questions, please include your order number so we can help faster.</p></PolicySection>
    <div className="store-contact-helpful-links"><PolicySection title="Helpful Links">
      <nav aria-label="Support links" className="store-policy-link-grid grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        {helpfulLinks.map(({ href, title, subtitle, Icon }) => <Link key={href} href={href} className="group flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-[#E5D6C4] bg-[#FFFCF7] p-5 shadow-[0_4px_14px_rgba(37,34,31,0.04)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[#8B5E3C]/50 hover:bg-white hover:shadow-[0_14px_30px_rgba(139,94,60,0.12)] active:translate-y-0 active:scale-[0.99] sm:p-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFE5D8] text-[#734D30] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#8B5E3C] group-hover:text-white" aria-hidden="true"><Icon className="h-5 w-5" strokeWidth={1.9} /></span>
          <span className="min-w-0 flex-1 font-sans"><span className="block truncate text-[16px] font-semibold text-[#25221F] transition-colors group-hover:text-[#734D30]">{title}</span><span className="mt-0.5 block truncate text-[13px] leading-snug text-[#887D70]">{subtitle}</span></span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5D6C4]/80 bg-[#FAF6F1] text-[#734D30] transition-all duration-300 group-hover:border-[#8B5E3C] group-hover:bg-[#8B5E3C] group-hover:text-white" aria-hidden="true"><ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.9} /></span>
        </Link>)}
      </nav>
    </PolicySection></div>
  </PolicyPageLayout>;
}
