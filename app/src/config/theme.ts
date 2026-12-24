import type { TextStyle, ViewStyle } from 'react-native';

/** Customer storefront palette. Existing aliases keep component interfaces stable. */
export const colors = {
  warmIvory: '#F4EFE6',
  cream: '#FAF6F1',
  deepBlack: '#141414',
  eucalyptus: '#4A6343',
  sage: '#5E7157',
  sageLight: '#7C8F74',
  slateBlue: '#3A5B78',
  warmAmber: '#9A6324',
  terracottaRed: '#A63D32',
  softBeige: '#E5D6C4',
  sand: '#D5BCA1',
  caramelBrown: '#8B5E3C',
  caramelPressed: '#734D30',
  warmTaupe: '#AAA093',
  softGrey: '#887D70',
  textPrimary: '#25221F',
  textSecondary: '#887D70',
  borderSubtle: 'rgba(170, 160, 147, 0.35)',
  terracottaPromo: '#B84A39',
  promoCream: '#FFF8EF',
  background: '#F4EFE6',
  backgroundAlt: '#E5D6C4',
  sectionPeach: '#E5D6C4',
  sectionSage: '#E5D6C4',
  surface: '#FFFFFF',
  surfaceMuted: '#E5D6C4',
  mintSage: '#E5D6C4',
  butterYellow: '#D5BCA1',
  ink: '#25221F',
  charcoal: '#25221F',
  inkSecondary: '#887D70',
  inkMuted: '#887D70',
  accent: '#8B5E3C',
  accentDark: '#734D30',
  price: '#8B5E3C',
  priceOriginal: '#C2413B',
  priceOriginalStrike: '#DC2626',
  border: '#AAA093',
  borderStrong: 'rgba(170, 160, 147, 0.6)',
  white: '#FFFFFF',
  creamText: '#F4EFE6',
  success: '#4A6343',
  warning: '#9A6324',
  error: '#A63D32',
  elevated: '#FFFFFF',
  primary: '#8B5E3C',
  primaryHover: '#734D30',
  muted: '#887D70',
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

const numeric: TextStyle['fontVariant'] = ['tabular-nums', 'lining-nums'];
export const typography = {
  heroHeading: { fontFamily: fonts.cormorantBold, fontSize: 44, lineHeight: 48, color: colors.ink },
  sectionHeading: { fontFamily: fonts.cormorantBold, fontSize: 34, lineHeight: 39, color: colors.ink },
  pageHeading: { fontFamily: fonts.cormorantBold, fontSize: 38, lineHeight: 42, color: colors.ink },
  eyebrow: { fontFamily: fonts.manropeBold, fontSize: 12, lineHeight: 18, letterSpacing: 1.7, textTransform: 'uppercase', color: colors.accent },
  body: { fontFamily: fonts.manropeRegular, fontSize: 16, lineHeight: 26, color: colors.inkSecondary },
  bodyMedium: { fontFamily: fonts.manropeMedium, fontSize: 16, lineHeight: 25, color: colors.inkSecondary },
  cardTitle: { fontFamily: fonts.manropeSemiBold, fontSize: 15, lineHeight: 21, color: colors.charcoal },
  price: { fontFamily: fonts.manropeBold, fontSize: 18, lineHeight: 23, color: colors.price, fontVariant: numeric },
  startsFrom: { fontFamily: fonts.manropeMedium, fontSize: 12, lineHeight: 17, color: colors.inkMuted, fontVariant: numeric },
  button: { fontFamily: fonts.manropeSemiBold, fontSize: 14, lineHeight: 20, color: colors.creamText },
  navLabel: { fontFamily: fonts.manropeMedium, fontSize: 13, lineHeight: 19, color: colors.ink },
  display: fonts.cormorantRegular,
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 9999 } as const;
export const shadows: { card: ViewStyle } = {
  card: {
    shadowColor: '#25221F',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
};

export const theme = { colors, fonts, typography, spacing, radii, shadows } as const;
export type TypographyVariant = Exclude<keyof typeof typography, 'display'>;
