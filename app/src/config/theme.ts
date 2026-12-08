import type { TextStyle, ViewStyle } from 'react-native';

/** Storefront values follow frontend/src/app/globals.css (.public-shell and product cards). */
export const colors = {
  background: '#FAF6F0',
  backgroundAlt: '#F4ECE2',
  surface: '#FFFFFF',
  surfaceMuted: '#F3E7DF',
  ink: '#2B2520',
  inkSecondary: '#59514A',
  inkMuted: '#85786D',
  accent: '#A85D44',
  accentDark: '#8F4D36',
  price: '#26533A',
  priceOriginal: '#B91C1C',
  priceOriginalStrike: '#DC2626',
  border: 'rgba(43, 37, 32, 0.12)',
  borderStrong: 'rgba(43, 37, 32, 0.22)',
  white: '#FFFFFF',
  creamText: '#FAF6F0',
  success: '#26533A',
  warning: '#B45309',
  error: '#B91C1C',
  // Existing scaffold names stay available until their placeholders are implemented.
  elevated: '#FFFFFF',
  primary: '#2B2520',
  primaryHover: '#1D1A18',
  muted: '#85786D',
  oldPrice: '#B91C1C',
} as const;

export const fonts = {
  cormorantRegular: 'CormorantGaramond_400Regular',
  cormorantItalic: 'CormorantGaramond_400Regular_Italic',
  cormorantSemiBold: 'CormorantGaramond_600SemiBold',
  cormorantSemiBoldItalic: 'CormorantGaramond_600SemiBold_Italic',
  cormorantBold: 'CormorantGaramond_700Bold',
  cormorantBoldItalic: 'CormorantGaramond_700Bold_Italic',
  manropeRegular: 'Manrope_400Regular',
  manropeMedium: 'Manrope_500Medium',
  manropeSemiBold: 'Manrope_600SemiBold',
  manropeBold: 'Manrope_700Bold',
} as const;

const numeric: TextStyle['fontVariant'] = ['tabular-nums'];
export const typography = {
  heroHeading: { fontFamily: fonts.cormorantBoldItalic, fontSize: 44, lineHeight: 48, color: colors.ink },
  sectionHeading: { fontFamily: fonts.cormorantBoldItalic, fontSize: 34, lineHeight: 39, color: colors.ink },
  pageHeading: { fontFamily: fonts.cormorantBoldItalic, fontSize: 38, lineHeight: 42, color: colors.ink },
  eyebrow: { fontFamily: fonts.manropeBold, fontSize: 12, lineHeight: 18, letterSpacing: 1.7, textTransform: 'uppercase', color: colors.accent },
  body: { fontFamily: fonts.manropeRegular, fontSize: 16, lineHeight: 26, color: colors.inkSecondary },
  bodyMedium: { fontFamily: fonts.manropeMedium, fontSize: 16, lineHeight: 25, color: colors.inkSecondary },
  cardTitle: { fontFamily: fonts.manropeSemiBold, fontSize: 15, lineHeight: 21, color: colors.ink },
  price: { fontFamily: fonts.manropeBold, fontSize: 16, lineHeight: 22, color: colors.price, fontVariant: numeric },
  startsFrom: { fontFamily: fonts.manropeMedium, fontSize: 12, lineHeight: 17, color: colors.inkMuted, fontVariant: numeric },
  button: { fontFamily: fonts.manropeSemiBold, fontSize: 14, lineHeight: 20, color: colors.creamText },
  navLabel: { fontFamily: fonts.manropeMedium, fontSize: 13, lineHeight: 19, color: colors.ink },
  // Used by the pre-existing empty placeholders and Home API smoke screen.
  display: fonts.cormorantRegular,
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 9999 } as const;
export const shadows: { card: ViewStyle } = {
  card: {
    shadowColor: '#23190F',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
};

export const theme = { colors, fonts, typography, spacing, radii, shadows } as const;
export type TypographyVariant = Exclude<keyof typeof typography, 'display'>;
