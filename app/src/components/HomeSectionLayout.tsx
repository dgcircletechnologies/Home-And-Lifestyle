import React, { useContext, type ReactNode } from 'react';
import { Platform, Text, View, type StyleProp, type TextStyle } from 'react-native';
import { theme } from '../config/theme';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AppButton } from './AppButton';
import { AppText, FontAvailabilityContext } from './AppText';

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

export function HomeSectionHeader({ lead, emphasis, eyebrow, action, onAction }: {
  lead: string; emphasis: string; eyebrow?: string; action: string; onAction: () => void;
}) {
  return <View style={{ marginHorizontal: 14, marginBottom: 10, flexDirection: 'row', flexWrap: 'wrap',
    alignItems: 'center', justifyContent: 'space-between', rowGap: 10, columnGap: 12 }}>
    <View style={{ flex: 1, flexShrink: 1, minWidth: 190 }}>
      {eyebrow ? <AppText variant="eyebrow" numberOfLines={1}
        style={{ fontSize: 10, lineHeight: 14, marginBottom: 3 }}>{eyebrow}</AppText> : null}
      <EditorialSectionHeading lead={lead} emphasis={emphasis} />
    </View>
    <AppButton variant="primary" size="sm" onPress={onAction} style={{ flexShrink: 0 }}
      textStyle={{ fontSize: 11, lineHeight: 15 }}>
      {action} →
    </AppButton>
  </View>;
}
