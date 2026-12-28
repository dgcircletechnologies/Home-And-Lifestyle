import React from 'react';
import { Linking, View } from 'react-native';
import { env } from '../config/env';
import { theme } from '../config/theme';
import { AppText } from './AppText';

export type MarkdownContentProps = { content: string };
const tokenPattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
function safeLink(raw: string) {
  const value = raw.trim();
  if (value.startsWith('/') && !value.startsWith('//')) return env.webBaseUrl ? `${env.webBaseUrl}${value}` : null;
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.toString() : null; }
  catch { return null; }
}
function inline(value: string, prefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  for (const [index, match] of [...value.matchAll(tokenPattern)].entries()) {
    const start = match.index ?? 0;
    if (start > cursor) nodes.push(value.slice(cursor, start));
    const token = match[0];
    const key = `${prefix}-${index}`;
    if (token.startsWith('[')) {
      const parts = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      const url = parts ? safeLink(parts[2]) : null;
      nodes.push(url ? <AppText key={key} variant="body" accessibilityRole="link"
        onPress={() => { void Linking.openURL(url).catch(() => undefined); }}
        style={{ color: theme.colors.accent, textDecorationLine: 'underline' }}>{parts![1]}</AppText>
        : parts?.[1] ?? token);
    } else if (token.startsWith('**')) nodes.push(<AppText key={key} variant="body"
      style={{ fontFamily: theme.fonts.manropeBold }}>{token.slice(2, -2)}</AppText>);
    else nodes.push(<AppText key={key} variant="body"
      style={{ fontFamily: theme.fonts.manropeRegular, fontStyle: 'italic' }}>{token.slice(1, -1)}</AppText>);
    cursor = start + token.length;
  }
  if (cursor < value.length) nodes.push(value.slice(cursor));
  return nodes;
}
type Block = { kind: 'heading2' | 'heading3' | 'paragraph' | 'quote' | 'bullet' | 'number'; text: string; index: number };
function parse(content: string): Block[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) { blocks.push({ kind: heading[1].length >= 3 ? 'heading3' : 'heading2',
      text: heading[2], index: index++ }); continue; }
    if (/^>\s+/.test(line)) {
      const start = index; const parts: string[] = [];
      while (index < lines.length && /^>\s+/.test(lines[index].trim()))
        parts.push(lines[index++].trim().replace(/^>\s+/, ''));
      blocks.push({ kind: 'quote', text: parts.join(' '), index: start }); continue;
    }
    const list = /^([-*]|\d+\.)\s+/.exec(line);
    if (list) {
      const kind = /^\d/.test(list[1]) ? 'number' : 'bullet';
      while (index < lines.length && (kind === 'number' ? /^\d+\.\s+/.test(lines[index].trim())
        : /^[-*]\s+/.test(lines[index].trim()))) {
        blocks.push({ kind, text: lines[index].trim().replace(/^([-*]|\d+\.)\s+/, ''), index });
        index += 1;
      }
      continue;
    }
    const start = index; const parts: string[] = [];
    while (index < lines.length && lines[index].trim()
      && !/^(#{1,6}\s+|>\s+|[-*]\s+|\d+\.\s+)/.test(lines[index].trim()))
      parts.push(lines[index++].trim());
    if (!parts.length) { index += 1; continue; }
    blocks.push({ kind: 'paragraph', text: parts.join(' '), index: start });
  }
  return blocks;
}
export function MarkdownContent({ content }: MarkdownContentProps) {
  const blocks = parse(content);
  let listNumber = 0;
  return <View style={{ gap: 13 }}>
    {blocks.map(block => {
      if (block.kind === 'heading2' || block.kind === 'heading3') return <AppText key={block.index}
        variant="sectionHeading" style={{ fontFamily: theme.fonts.cormorantBold,
          fontSize: block.kind === 'heading2' ? 29 : 24,
          lineHeight: block.kind === 'heading2' ? 34 : 29, marginTop: 8 }}>
        {inline(block.text, `h-${block.index}`)}</AppText>;
      if (block.kind === 'quote') return <View key={block.index} style={{ paddingVertical: 14,
        paddingHorizontal: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5D6C4',
        borderLeftWidth: 4, borderLeftColor: '#8B5E3C', borderRadius: 14, ...theme.shadows.card }}>
        <AppText variant="body" style={{ lineHeight: 25 }}>{inline(block.text, `q-${block.index}`)}</AppText>
      </View>;
      if (block.kind === 'bullet' || block.kind === 'number') {
        listNumber = block.kind === 'number' ? listNumber + 1 : 0;
        return <View key={block.index} style={{ flexDirection: 'row', gap: 9, paddingLeft: 7 }}>
          <AppText variant="body" style={{ color: theme.colors.accent, minWidth: 17,
            fontVariant: ['tabular-nums', 'lining-nums'] }}>{block.kind === 'number' ? `${listNumber}.` : '•'}</AppText>
          <AppText variant="body" style={{ flex: 1, lineHeight: 25 }}>
            {inline(block.text, `li-${block.index}`)}</AppText>
        </View>;
      }
      listNumber = 0;
      return <AppText key={block.index} variant="body" style={{ lineHeight: 26 }}>
        {inline(block.text, `p-${block.index}`)}</AppText>;
    })}
  </View>;
}
