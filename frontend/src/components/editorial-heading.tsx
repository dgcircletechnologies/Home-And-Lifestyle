import type { ReactNode } from 'react';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'div';

/**
 * Splits a heading so leading words stay upright and the final word
 * (including punctuation) uses the loaded italic face at its heading weight.
 * Single-word headings remain upright to avoid whole-title italics.
 */
export function formatLastWordItalic(text: string): ReactNode {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const match = /^(.*?)(\s+)(\S+)$/.exec(trimmed);
  if (!match) {
    return trimmed;
  }

  const [, leading, , lastWord] = match;
  return (
    <>{leading} <em className="store-heading-emphasis">{lastWord}</em></>
  );
}

export function StoreItalicLastWord({ text }: { text: string }) {
  return formatLastWordItalic(text);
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
