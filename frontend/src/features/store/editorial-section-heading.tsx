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
    {trailing ? <>{lead} {words.length > 0 && <em>{words.join(' ')}{' '}</em>}<span className="inline-flex items-center gap-2 whitespace-nowrap align-middle"><em>{lastWord}</em>{trailing}</span></> : <>{lead} <em>{emphasis}</em></>}
  </h2>;
}
