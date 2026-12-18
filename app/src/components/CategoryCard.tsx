import React from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Category, Promotion } from '../types';
import { AppText } from './AppText';
import { StorefrontImage } from './StorefrontVisuals';

export type CategoryCardProps = {
  category: Category & { activeOffer?: Promotion | null };
  offer?: Promotion | null;
  offerLabel?: string | null;
  showCta?: boolean;
  titleSize?: number;
  homeGrid?: boolean;
  style?: StyleProp<ViewStyle>;
};

function labelFor(offer?: Promotion | null) {
  if (!offer) return null;
  const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
  const percent = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
  return offer.discountType === 'PERCENTAGE'
    ? `${percent.format(offer.discountValue)}% OFF`
    : `₹${whole.format(Math.round(offer.discountValue))} OFF`;
}

export function CategoryCard({ category, offer, offerLabel, showCta = true, titleSize = 21, homeGrid = false, style }: CategoryCardProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const badge = offerLabel ?? labelFor(offer ?? category.activeOffer);
  if (homeGrid) return <Pressable accessibilityRole="link" accessibilityLabel={`Explore ${category.name}`}
    onPress={() => navigation.navigate('CategoryProducts', { slug: category.slug })}
    style={({ pressed }) => [{ borderRadius: 12, overflow: 'hidden', borderWidth: 1,
      borderColor: 'rgba(170, 160, 147, 0.25)', borderBottomWidth: 3,
      borderBottomColor: 'rgba(170, 160, 147, 0.32)', backgroundColor: theme.colors.white,
      shadowColor: '#25221F', shadowOpacity: pressed ? 0.12 : 0.16, shadowRadius: pressed ? 8 : 12,
      shadowOffset: { width: 0, height: pressed ? 4 : 8 }, elevation: pressed ? 4 : 8,
      transform: [{ translateY: pressed ? 2 : 0 }] }, style]}>
    <View style={{ width: '100%', aspectRatio: 4 / 5, overflow: 'hidden', backgroundColor: theme.colors.backgroundAlt }}>
      <StorefrontImage image={category.primaryImage ?? category.image} alt={category.name} style={{ width: '100%', height: '100%' }} />
      {badge ? <View pointerEvents="none" style={{ position: 'absolute', top: 8, right: 8, maxWidth: '90%',
        paddingHorizontal: 8, paddingVertical: 4, borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.sand }}>
        <AppText variant="navLabel" numberOfLines={1} style={{ color: theme.colors.charcoal,
          fontFamily: theme.fonts.manropeBold, fontSize: 10, lineHeight: 14,
          fontVariant: ['tabular-nums'], letterSpacing: 0.5 }}>{badge}</AppText>
      </View> : null}
    </View>
    <View style={{ flex: 1, minHeight: 60, paddingHorizontal: 12, paddingVertical: 14,
      alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.white }}>
      <AppText variant="navLabel" numberOfLines={3} style={{ color: theme.colors.charcoal,
        fontFamily: theme.fonts.cormorantSemiBoldItalic, fontStyle: 'italic', fontWeight: '600',
        fontSize: 18, lineHeight: 22, letterSpacing: 0, textTransform: 'none',
        textAlign: 'center', paddingRight: 2 }}>{category.name}</AppText>
    </View>
  </Pressable>;
  return <Pressable accessibilityRole="link" accessibilityLabel={`Explore ${category.name}`}
    onPress={() => navigation.navigate('CategoryProducts', { slug: category.slug })}
    style={({ pressed }) => [{ aspectRatio: 3 / 4, borderRadius: theme.radii.md, overflow: 'hidden',
      backgroundColor: theme.colors.backgroundAlt, opacity: pressed ? 0.92 : 1 }, style]}>
    <StorefrontImage image={category.primaryImage ?? category.image} alt={category.name} style={{ flex: 1 }} />
    <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.62)']}
      locations={[0, 1]} pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%' }} />
    {badge ? <View pointerEvents="none" style={{ position: 'absolute', top: 10, right: 10, maxWidth: '82%',
      paddingHorizontal: 10, paddingVertical: 5, borderRadius: theme.radii.pill,
      borderWidth: 1, borderColor: theme.colors.borderSubtle, backgroundColor: theme.colors.sand }}>
      <AppText variant="navLabel" numberOfLines={1} style={{ color: theme.colors.charcoal,
        fontFamily: theme.fonts.manropeBold, fontSize: 11, lineHeight: 15,
        fontVariant: ['tabular-nums'], letterSpacing: 0.5 }}>{badge}</AppText>
    </View> : null}
    <View pointerEvents="none" style={{ position: 'absolute', bottom: showCta ? 0 : 18, left: 14, right: 14, alignItems: 'center' }}>
      <AppText variant="cardTitle" numberOfLines={2} style={{ color: theme.colors.white,
        fontFamily: theme.fonts.manropeBold, fontSize: titleSize, lineHeight: Math.round(titleSize * 1.2),
        textAlign: 'center', textShadowColor: 'rgba(0, 0, 0, 0.45)', textShadowRadius: 4,
        textShadowOffset: { width: 0, height: 1 } }}>{category.name}</AppText>
      {showCta && <View style={{ marginTop: 10, marginBottom: 20, borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.white, paddingHorizontal: 24, paddingVertical: 10 }}>
        <AppText variant="navLabel" style={{ color: theme.colors.charcoal, fontFamily: theme.fonts.manropeBold,
          fontSize: 11, lineHeight: 14, letterSpacing: 1.1, textTransform: 'uppercase' }}>SHOP NOW</AppText>
      </View>}
    </View>
  </Pressable>;
}
