import type { CSSProperties, ReactNode } from 'react';

export function EditorialSectionHeading({ id, lead, emphasis, className = '', style, trailing }: {
  id: string;
  lead: string;
  emphasis: string;
  className?: string;
  style?: CSSProperties;
  trailing?: ReactNode;
}) {
  const words = emphasis.trim().split(/\s+/);
  const lastWord = words.pop() ?? '';
  return <h2 id={id} className={`store-editorial-section-title ${className}`} style={style}>
    {lead}{words.length > 0 ? ` ${words.join(' ')}` : ''}{' '}
    {trailing ? (
      <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
        <em>{lastWord}</em>
        <span className="inline-flex items-center -translate-y-[2px] md:-translate-y-[3px]">{trailing}</span>
      </span>
    ) : (
      <em>{lastWord}</em>
    )}
  </h2>;
}
