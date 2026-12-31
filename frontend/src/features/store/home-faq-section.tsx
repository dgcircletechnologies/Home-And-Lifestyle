import { EditorialSectionHeading } from './editorial-section-heading';
import { FaqAccordion } from './support/faq-accordion';
import { homeFaqItems } from './support/faq-data';

export function HomeFaqSection() {
  return <section className="store-home-faq w-full bg-[#F4EFE6]" aria-labelledby="home-faq-heading">
    <div className="store-section mx-auto grid w-full max-w-[1440px] grid-cols-1 items-start gap-8 px-3 sm:px-5 lg:grid-cols-[36%_1fr] lg:gap-16 lg:px-8">
      <div>
        <p className="store-kicker !text-[#25221F]">Good to know</p>
        <EditorialSectionHeading id="home-faq-heading" lead="Frequently Asked" emphasis="Questions" />
        <p className="mt-4 text-[#5E564E]">Quick answers on shipping, returns, orders, and care.</p>
      </div>
      <div>
        <FaqAccordion items={homeFaqItems} />
      </div>
    </div>
  </section>;
}
