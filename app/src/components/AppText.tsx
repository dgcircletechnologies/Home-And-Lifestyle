import React, { createContext, useContext } from 'react';
import { Platform, Text, type TextProps } from 'react-native';
import { theme, type TypographyVariant } from '../config/theme';

export type AppTextProps = TextProps & { variant?: TypographyVariant };
export const FontAvailabilityContext = createContext(true);

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  const fontsAvailable = useContext(FontAvailabilityContext);
  const fallbackFont = variant.endsWith('Heading')
    ? Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' })
    : Platform.select({ ios: 'System', android: 'sans-serif', default: 'sans-serif' });
  return <Text {...props} style={[{ fontVariant: ['tabular-nums', 'lining-nums'] }, theme.typography[variant], !fontsAvailable && { fontFamily: fallbackFont }, style]} />;
}
