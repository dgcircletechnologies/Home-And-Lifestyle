import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AppText } from './AppText';
import { PriceDisplay } from './PriceDisplay';
import { WishlistHeart } from './WishlistHeart';
import { StorefrontImage, productOfferLabel, productPrice, useReducedMotion, type CardProduct } from './StorefrontVisuals';

export type ProductCardProps = { product: CardProduct; style?: StyleProp<ViewStyle> };

export function ProductOfferRibbon({ label }: { label: string }) {
  const { width: windowWidth } = useWindowDimensions();
  const ribbonWidth = windowWidth <= 370 ? 132 : 144;
  const reducedMotion = useReducedMotion();
  const sheenProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      sheenProgress.stopAnimation();
      sheenProgress.setValue(0);
      return;
    }
    const sheen = Animated.loop(Animated.timing(sheenProgress, {
      toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true,
    }));
    sheen.start();
    return () => sheen.stop();
  }, [reducedMotion, sheenProgress]);

  const sheenX = sheenProgress.interpolate({ inputRange: [0, 1], outputRange: [-40, ribbonWidth + 40] });
  return <View pointerEvents="none" style={{ position: 'absolute', top: 17, left: -37, zIndex: 3,
    width: ribbonWidth, backgroundColor: '#D5BCA1', transform: [{ rotate: '-45deg' }],
    shadowColor: '#25221F', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3,
    shadowRadius: 5, elevation: 5 }}>
    <LinearGradient colors={['#E5D6C4', '#D5BCA1', '#C6A989']} locations={[0, 0.55, 1]}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: '100%', paddingHorizontal: 2, paddingVertical: 6, overflow: 'hidden',
        borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}>
      {!reducedMotion && <Animated.View style={{ position: 'absolute', top: -12, bottom: -12, left: 0,
        width: 20, backgroundColor: 'rgba(255,255,255,0.22)',
        transform: [{ translateX: sheenX }, { rotate: '20deg' }] }} />}
      <AppText variant="navLabel" numberOfLines={1} adjustsFontSizeToFit style={{ position: 'relative', color: '#25221F',
        textAlign: 'center', textTransform: 'uppercase', fontSize: 10, lineHeight: 12,
        fontFamily: theme.fonts.manropeBold, fontWeight: '700', letterSpacing: 0.4,
        textShadowColor: 'rgba(37,34,31,0.28)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2,
        fontVariant: ['tabular-nums', 'lining-nums'] }}>{label}</AppText>
    </LinearGradient>
  </View>;
}

export function ProductCard({ product, style }: ProductCardProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const offerLabel = productOfferLabel(product);
  return <Pressable accessibilityRole="link" accessibilityLabel={`View ${product.name}`}
    onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })}
    style={({ pressed }) => [{ backgroundColor: theme.colors.surface, borderRadius: theme.radii.lg,
      borderWidth: 0, overflow: 'hidden', opacity: pressed ? 0.92 : 1,
      ...theme.shadows.card }, style]}>
    <View style={{ aspectRatio: 4 / 5, width: '100%', position: 'relative', overflow: 'hidden',
      borderTopLeftRadius: theme.radii.lg, borderTopRightRadius: theme.radii.lg, backgroundColor: theme.colors.backgroundAlt }}>
      <StorefrontImage image={product.primaryImage ?? product.image} alt={product.name}
        style={{ flex: 1, borderTopLeftRadius: theme.radii.lg, borderTopRightRadius: theme.radii.lg }} />
      <View style={{ position: 'absolute', top: 10, right: 10, zIndex: 4 }}><WishlistHeart productId={product.id} name={product.name} size={21} /></View>
      {offerLabel ? <ProductOfferRibbon label={offerLabel} /> : null}
    </View>
    <View style={{ paddingHorizontal: 12, paddingTop: 11, paddingBottom: 12, minHeight: 88, gap: 4 }}>
      <AppText variant="cardTitle" numberOfLines={1} ellipsizeMode="tail">{product.name}</AppText>
      <PriceDisplay {...productPrice(product)} />
    </View>
  </Pressable>;
}
