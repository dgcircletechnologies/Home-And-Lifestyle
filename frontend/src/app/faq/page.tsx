import { StoreItalicLastWord } from '../../components/editorial-heading';
import type { Metadata } from 'next';
import { PolicyPageLayout, PolicySection } from '../../features/store/support/policy-layout';
import { StoreCTA } from '../../features/store/store-cta';
import { faqGroups } from '../../features/store/support/faq-data';
import { FaqAccordion } from '../../features/store/support/faq-accordion';
export const metadata: Metadata = { title: 'Frequently Asked Questions | Home & Lifestyle', description: 'Answers about orders, Razorpay payments, shipping, returns, products, coupons and accounts.' };
export default function Page() { return <PolicyPageLayout eyebrow="Good to know" title="Frequently Asked Questions" subtitle="A few answers to make shopping feel simpler." updated={false}>{faqGroups.map(group=><PolicySection key={group.title} title={group.title}><FaqAccordion items={group.items} /></PolicySection>)}<aside className="store-policy-questions"><p className="store-kicker">Need a hand?</p><h2 className="store-section-emphasis"><StoreItalicLastWord text="We’d Love To Help."/></h2><p>Reach out and we’ll help you find the answer.</p><StoreCTA href="/contact">Contact &amp; support →</StoreCTA></aside></PolicyPageLayout>; }
