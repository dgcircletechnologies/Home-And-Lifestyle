import type { TextStyle, ViewStyle } from 'react-native';

/**
 * Bright & Premium visual identity tokens (60 / 25 / 10 / 5 hierarchy):
 * 60% Cream White (#FFF8EF), 25% Peach (#F4DCC5) & Mint Sage (#D7E5D1) / Terracotta Blush (#E9BFA8),
 * 10% Forest Green (#354B3D), 5% Soft Butter Yellow (#E8DFA5).
 */
export const colors = {
  background: '#FFF8EF',
  backgroundAlt: '#F4DCC5',
  sectionPeach: 'rgba(244, 220, 197, 0.45)',
  sectionSage: 'rgba(215, 229, 209, 0.40)',
  surface: '#FFFFFF',
  surfaceMuted: '#E9BFA8',
  mintSage: '#D7E5D1',
  butterYellow: '#E8DFA5',
  ink: '#354B3D',
  charcoal: '#1C1F1D',
  inkSecondary: '#5C645E',
  inkMuted: '#5C645E',
  accent: '#354B3D',
  accentDark: '#26382D',
  price: '#26533A',
  priceOriginal: '#C2413B',
  priceOriginalStrike: '#DC2626',
  border: 'rgba(53, 75, 61, 0.12)',
  borderStrong: 'rgba(53, 75, 61, 0.28)',
  white: '#FFFFFF',
  creamText: '#FFF8EF',
  success: '#354B3D',
  warning: '#B45309',
  error: '#B91C1C',
  elevated: '#FFFFFF',
  primary: '#354B3D',
  primaryHover: '#26382D',
  muted: '#5E7265',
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
  cardTitle: { fontFamily: fonts.manropeSemiBold, fontSize: 15, lineHeight: 21, color: colors.charcoal },
  price: { fontFamily: fonts.manropeBold, fontSize: 16, lineHeight: 22, color: colors.price, fontVariant: numeric },
  startsFrom: { fontFamily: fonts.manropeMedium, fontSize: 12, lineHeight: 17, color: colors.inkMuted, fontVariant: numeric },
  button: { fontFamily: fonts.manropeSemiBold, fontSize: 14, lineHeight: 20, color: colors.creamText },
  navLabel: { fontFamily: fonts.manropeMedium, fontSize: 13, lineHeight: 19, color: colors.ink },
  display: fonts.cormorantRegular,
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 9999 } as const;
export const shadows: { card: ViewStyle } = {
  card: {
    shadowColor: '#354B3D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
};

export const theme = { colors, fonts, typography, spacing, radii, shadows } as const;
export type TypographyVariant = Exclude<keyof typeof typography, 'display'>;
