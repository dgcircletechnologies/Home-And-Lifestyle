import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import { theme } from '../config/theme';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

export type HomeSectionTone = 'cream' | 'peach' | 'sage';

export function HomeSectionFrame({
  children,
  alternate = false,
  tone,
}: {
  children: ReactNode;
  alternate?: boolean;
  tone?: HomeSectionTone;
}) {
  const resolvedTone: HomeSectionTone = tone ?? (alternate ? 'peach' : 'cream');
  const backgroundColor =
    resolvedTone === 'peach'
      ? theme.colors.sectionPeach
      : resolvedTone === 'sage'
        ? theme.colors.sectionSage
        : theme.colors.background;

  return <View style={{ position: 'relative', paddingVertical: 22, backgroundColor }}>
    <AmbientBackdrop variant="quiet" />
    <View style={{ position: 'relative' }}>{children}</View>
  </View>;
}

export function HomeSectionHeader({ title, eyebrow, action, onAction }: {
  title: string; eyebrow?: string; action: string; onAction: () => void;
}) {
  return <View style={{ marginHorizontal: 14, marginBottom: 10, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
    <View style={{ flex: 1, minWidth: 0 }}>
      {eyebrow ? <AppText variant="eyebrow" numberOfLines={1}
        style={{ fontSize: 10, lineHeight: 14, marginBottom: 3 }}>{eyebrow}</AppText> : null}
      <AppText variant="sectionHeading" numberOfLines={1} ellipsizeMode="tail"
        adjustsFontSizeToFit minimumFontScale={0.75}
        style={{ fontFamily: theme.fonts.cormorantBoldItalic, fontSize: 25, lineHeight: 29 }}>{title}</AppText>
    </View>
    <AppButton variant="primary" size="sm" onPress={onAction} style={{ flexShrink: 0 }}
      textStyle={{ fontSize: 11, lineHeight: 15 }}>
      {action} →
    </AppButton>
  </View>;
}
