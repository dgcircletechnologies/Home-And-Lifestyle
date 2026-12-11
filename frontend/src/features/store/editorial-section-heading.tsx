import type { CSSProperties } from 'react';

export function EditorialSectionHeading({ id, lead, emphasis, className = '', style }: {
  id: string;
  lead: string;
  emphasis: string;
  className?: string;
  style?: CSSProperties;
}) {
  return <h2 id={id} className={`store-editorial-section-title ${className}`} style={style}>
    {lead} <em>{emphasis}</em>
  </h2>;
}
