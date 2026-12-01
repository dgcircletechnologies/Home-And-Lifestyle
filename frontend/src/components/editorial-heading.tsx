import type { ReactNode } from 'react';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'div';

/**
 * Splits a heading so the leading words stay upright (`400`) and the final word
 * (including any trailing punctuation) renders in Cormorant Garamond Italic (`400`).
 * Single-word headings remain upright to avoid whole-title italics.
 */
export function formatLastWordItalic(text: string): ReactNode {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const match = /^(.*?)(\s+)(\S+)$/.exec(trimmed);
  if (!match) {
    return <span className="not-italic font-normal">{trimmed}</span>;
  }

  const [, leading, , lastWord] = match;
  return (
    <>
      <span className="not-italic font-normal">{leading}</span>{' '}
      <span className="italic font-normal">{lastWord}</span>
    </>
  );
}

export function EditorialHeading({
  text,
  as: Tag = 'h2',
  id,
  className,
  tabIndex,
}: {
  text: string;
  as?: HeadingTag;
  id?: string;
  className?: string;
  tabIndex?: number;
}) {
  return (
    <Tag id={id} className={className} tabIndex={tabIndex}>
      {formatLastWordItalic(text)}
    </Tag>
  );
}
