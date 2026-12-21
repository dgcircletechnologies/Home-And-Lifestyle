'use client';

import { useId, useState } from 'react';

export function FaqAccordion({ items }: { items: readonly (readonly [string, string])[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const id = useId();

  return <div className="store-faq-accordion">
    {items.map(([question, answer], index) => {
      const open = openIndex === index;
      const panelId = `${id}-answer-${index}`;
      const buttonId = `${id}-question-${index}`;
      return <div key={question} className="border-b border-[#D5BCA1]/65">
        <button id={buttonId} type="button" aria-expanded={open} aria-controls={panelId}
          onClick={() => setOpenIndex(open ? null : index)}
          className="flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] leading-snug text-[#25221F] sm:text-[18px] md:text-[20px]">
          <span>{question}</span>
          <span aria-hidden="true" className={`faq-toggle-icon flex h-5 w-5 shrink-0 items-center justify-center text-[#734D30] transition-transform duration-300 sm:h-6 sm:w-6 ${open ? 'rotate-45' : ''}`}>
            <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg>
          </span>
        </button>
        <div id={panelId} role="region" aria-labelledby={buttonId} aria-hidden={!open}
          className={`grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
          <div className="overflow-hidden"><p className="pb-5 pr-8 text-[15px] leading-relaxed text-[#5E564E] sm:text-[16px]">{answer}</p></div>
        </div>
      </div>;
    })}
  </div>;
}
