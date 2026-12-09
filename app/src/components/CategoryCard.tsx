import React from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Category, Promotion } from '../types';
import { AppText } from './AppText';
import { SplitEditorialTitle, StorefrontImage } from './StorefrontVisuals';

export type CategoryCardProps = {
  category: Category & { activeOffer?: Promotion | null };
  offer?: Promotion | null;
  offerLabel?: string | null;
  titleSize?: number;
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

export function CategoryCard({ category, offer, offerLabel, titleSize = 32, style }: CategoryCardProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const badge = offerLabel ?? labelFor(offer ?? category.activeOffer);
  return <Pressable accessibilityRole="link" accessibilityLabel={`Explore ${category.name}`}
    onPress={() => navigation.navigate('CategoryProducts', { slug: category.slug })}
    style={({ pressed }) => [{ aspectRatio: 0.9, borderRadius: theme.radii.lg, overflow: 'hidden',
      backgroundColor: theme.colors.backgroundAlt, opacity: pressed ? 0.92 : 1 }, style]}>
    <StorefrontImage image={category.primaryImage ?? category.image} alt={category.name} style={{ flex: 1 }} />
    <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.20)', 'rgba(0,0,0,0.75)']}
      locations={[0, 0.35, 1]} pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '62%' }} />
    {badge ? <View style={{ position: 'absolute', top: 10, right: 10, maxWidth: '82%',
      paddingHorizontal: 10, paddingVertical: 5, borderRadius: theme.radii.pill,
      borderWidth: 1, borderColor: 'rgba(53, 75, 61, 0.16)', backgroundColor: theme.colors.butterYellow }}>
      <AppText variant="navLabel" numberOfLines={1} style={{ color: theme.colors.charcoal,
        fontFamily: theme.fonts.manropeBold, fontSize: 11, lineHeight: 15,
        fontVariant: ['tabular-nums'], letterSpacing: 0.5 }}>{badge}</AppText>
    </View> : null}
    <View style={{ position: 'absolute', bottom: 18, left: 18, right: 18 }}>
      <SplitEditorialTitle title={category.name} size={titleSize} />
      <AppText variant="navLabel" style={{ color: theme.colors.creamText, fontFamily: theme.fonts.manropeSemiBold,
        fontSize: 13, marginTop: 7 }}>Explore →</AppText>
    </View>
  </Pressable>;
}
