import React, { useContext, type ReactNode } from 'react';
import { Platform, Text, View, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';
import { theme } from '../config/theme';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AppButton } from './AppButton';
import { AppText, FontAvailabilityContext } from './AppText';

export type HomeSectionTone = 'cream' | 'peach' | 'sage';

export const homeSectionVerticalPadding = (width: number) => Math.round(width * 0.0825);

export function HomeSectionFrame({
  children,
  alternate = false,
  tone,
  topPadding,
}: {
  children: ReactNode;
  alternate?: boolean;
  tone?: HomeSectionTone;
  topPadding?: number;
}) {
  const { width } = useWindowDimensions();
  const resolvedTone: HomeSectionTone = tone ?? (alternate ? 'peach' : 'cream');
  const backgroundColor =
    resolvedTone === 'peach'
      ? theme.colors.sectionPeach
      : resolvedTone === 'sage'
        ? theme.colors.sectionSage
        : theme.colors.background;

  return <View style={{ position: 'relative', paddingVertical: homeSectionVerticalPadding(width), ...(topPadding === undefined ? {} : { paddingTop: topPadding }), backgroundColor }}>
    <AmbientBackdrop variant="quiet" />
    <View style={{ position: 'relative' }}>{children}</View>
  </View>;
}

export function EditorialSectionHeading({ lead, emphasis, style }: {
  lead: string;
  emphasis: string;
  style?: StyleProp<TextStyle>;
}) {
  const fontsAvailable = useContext(FontAvailabilityContext);
  const fallbackFont = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
  return <AppText variant="sectionHeading" style={[{
    fontFamily: fontsAvailable ? theme.fonts.cormorantBold : fallbackFont,
    fontSize: 25,
    lineHeight: 30,
    paddingRight: 4,
  }, style]}>
    {lead} <Text style={{ fontFamily: fontsAvailable ? theme.fonts.cormorantBoldItalic : fallbackFont,
      fontStyle: fontsAvailable ? 'normal' : 'italic' }}>{emphasis}</Text>
  </AppText>;
}

function CategoryOfferHeading({ lead, emphasis, badge }: { lead: string; emphasis: string; badge: ReactNode }) {
  const fontsAvailable = useContext(FontAvailabilityContext);
  const fallbackFont = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
  const words = emphasis.trim().split(/\s+/);
  const lastWord = words.pop() ?? '';
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 0, overflow: 'visible' }}>
    <EditorialSectionHeading lead={lead} emphasis={words.join(' ')} style={{ flexShrink: 1, lineHeight: 29 }} />
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0, overflow: 'visible' }}>
      <AppText variant="sectionHeading" style={{ fontFamily: fontsAvailable ? theme.fonts.cormorantBoldItalic : fallbackFont,
        fontStyle: fontsAvailable ? 'normal' : 'italic', fontSize: 25, lineHeight: 29, paddingRight: 4 }}>{lastWord}</AppText>
      {badge}
    </View>
  </View>;
}

export function HomeSectionHeader({ lead, emphasis, eyebrow, action, onAction, badge }: {
  lead: string; emphasis: string; eyebrow?: string; action: string; onAction: () => void; badge?: ReactNode;
}) {
  return <View style={{ marginHorizontal: 14, marginBottom: 10, ...(badge ? { paddingVertical: 8, overflow: 'visible' as const } : {}) }}>
    {eyebrow ? <AppText variant="eyebrow" numberOfLines={1}
      style={{ fontSize: 10, lineHeight: 14, marginBottom: 4 }}>{eyebrow}</AppText> : null}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 12, rowGap: 8 }}>
      <View style={{ flex: 1, minWidth: 0, paddingRight: badge ? 8 : 0, overflow: 'visible' }}>
        {badge ? <CategoryOfferHeading lead={lead} emphasis={emphasis} badge={badge} />
          : <EditorialSectionHeading lead={lead} emphasis={emphasis} style={{ maxWidth: '100%' }} />}
      </View>
      <AppButton variant="primary" size="sm" onPress={onAction}
        style={{ flexShrink: 0 }}
        textStyle={{ fontSize: 11, lineHeight: 15 }}>
        {action} →
      </AppButton>
    </View>
  </View>;
}
