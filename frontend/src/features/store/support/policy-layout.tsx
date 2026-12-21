import { StoreItalicLastWord } from '../../../components/editorial-heading';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { StoreContactDetails } from './store-contact-details';

export function PolicyPageLayout({ eyebrow = 'Information & support', title, subtitle, children, updated = true }: { eyebrow?: string; title: string; subtitle: string; children: ReactNode; updated?: boolean }) {
  return <div className="store-policy-page"><header className="store-policy-header mx-auto w-full"><Link href="/" className="store-policy-back">← Home</Link><p className="store-kicker">{eyebrow}</p><h1 className="store-editorial-title"><StoreItalicLastWord text={title}/></h1><p className="store-policy-subtitle">{subtitle}</p>{updated && <p className="store-policy-updated tabular-nums">Draft updated 24 November 2026 · Operational timelines are under review</p>}</header><div className="store-policy-body mx-auto w-full">{children}</div></div>;
}

export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return <section className="store-policy-section"><h2 className="store-section-emphasis"><StoreItalicLastWord text={title}/></h2>{children}</section>;
}

export function PolicyQuestions() {
  return <aside className="store-policy-questions"><div><p className="store-kicker">Still have a question?</p><h2 className="store-section-emphasis"><StoreItalicLastWord text="We’re here to help."/></h2><p>Include your order number when writing about an order.</p></div><StoreContactDetails compact /><Link href="/contact" className="store-home-cta mt-2 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 py-3.5 text-[15px] font-medium leading-none no-underline sm:mt-3 sm:px-8 sm:py-4 sm:text-[16px]">Contact &amp; support →</Link></aside>;
}
