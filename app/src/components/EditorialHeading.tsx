import React from 'react';
import { theme } from '../config/theme';
import { AppText } from './AppText';

export function EditorialHeading({ title, size = 38 }: { title: string; size?: number }) {
  const words = title.trim().split(/\s+/);
  const last = words.pop() ?? '';
  return <AppText accessibilityRole="header" style={{ fontFamily: theme.fonts.cormorantBold,
    fontSize: size, lineHeight: size + 5, color: theme.colors.charcoal }}>
    {words.length ? `${words.join(' ')} ` : ''}<AppText style={{ fontFamily: theme.fonts.cormorantBoldItalic,
      fontSize: size, lineHeight: size + 5, color: theme.colors.charcoal }}>{last}</AppText>
  </AppText>;
}
