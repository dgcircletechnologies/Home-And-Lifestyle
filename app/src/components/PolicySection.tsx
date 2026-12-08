import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';
export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return <View style={{ gap: 10, paddingVertical: 21, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
    <AppText variant="sectionHeading" style={{ fontFamily: theme.fonts.cormorantBold, fontSize: 28, lineHeight: 32 }}>{title}</AppText>
    {typeof children === 'string' ? <AppText variant="body">{children}</AppText> : children}
  </View>;
}
