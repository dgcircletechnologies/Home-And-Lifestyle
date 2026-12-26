import React, { useContext, useEffect, useState } from 'react';
import { AccessibilityInfo, Image, Platform, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { theme } from '../config/theme';
import { FontAvailabilityContext } from './AppText';
import type { Product, ProductOffer, ShopProduct, StoreImage } from '../types';
import { formatInr } from './PriceDisplay';

export type CardProduct = Product | ShopProduct;

export function StorefrontImage({ image, alt, style, resizeMode = 'cover' }: { image?: StoreImage | null; alt: string; style?: StyleProp<ViewStyle>; resizeMode?: 'cover' | 'contain' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [image?.url]);
  return <View style={[{ overflow: 'hidden', backgroundColor: theme.colors.backgroundAlt }, style]}>
    {image?.url && !failed ? <Image source={{ uri: image.url }} accessibilityLabel={image.altText || alt}
      resizeMode={resizeMode} onError={() => setFailed(true)} style={{ width: '100%', height: '100%' }} />
      : <View accessibilityLabel={`No image for ${alt}`} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12 }}>
        <Text style={{ color: theme.colors.inkMuted, fontFamily: theme.fonts.cormorantSemiBold, fontSize: 20, textAlign: 'center' }}>Home &amp; Lifestyle</Text>
      </View>}
  </View>;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduced(value); }).catch(() => undefined);
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { mounted = false; listener.remove(); };
  }, []);
  return reduced;
}

export function MutedStoreVideo({ url, active, style }: { url: string; active: boolean; style?: StyleProp<ViewStyle> }) {
  const focused = useIsFocused();
  const [firstFrame, setFirstFrame] = useState(false);
  const [failed, setFailed] = useState(false);
  const player = useVideoPlayer({ uri: url }, instance => { instance.muted = true; instance.loop = true; });

  useEffect(() => {
    const subscription = player.addListener('statusChange', event => {
      if (event.status === 'error') { setFailed(true); setFirstFrame(false); }
    });
    return () => subscription.remove();
  }, [player]);
  useEffect(() => {
    if (active && focused && !failed) {
      try { player.play(); } catch { setFailed(true); }
    } else player.pause();
    return () => player.pause();
  }, [active, failed, focused, player]);

  if (failed) return null;
  return <VideoView player={player} nativeControls={false} contentFit="cover" surfaceType="textureView"
    onFirstFrameRender={() => setFirstFrame(true)} style={[style, { opacity: firstFrame ? 1 : 0 }]} />;
}

export function SplitEditorialTitle({ title, size = 32, color = theme.colors.white, weight = 'semibold', style }: {
  title: string; size?: number; color?: string; weight?: 'semibold' | 'bold'; style?: StyleProp<TextStyle>;
}) {
  const available = useContext(FontAvailabilityContext);
  const words = title.trim().split(/\s+/).filter(Boolean);
  const split = words.length === 1 ? 0 : Math.ceil(words.length / 2);
  const upright = words.slice(0, split).join(' ');
  const italic = words.slice(split).join(' ');
  const fallback = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
  const uprightFont = weight === 'bold' ? theme.fonts.cormorantBold : theme.fonts.cormorantSemiBold;
  const italicFont = weight === 'bold' ? theme.fonts.cormorantBoldItalic : theme.fonts.cormorantSemiBoldItalic;
  return <Text style={[{ color, fontSize: size, lineHeight: size * 1.12, fontFamily: available ? uprightFont : fallback }, style]}>
    {upright}{upright && italic ? ' ' : ''}
    {italic ? <Text style={{ fontFamily: available ? italicFont : fallback, fontStyle: available ? 'normal' : 'italic' }}>{italic}</Text> : null}
  </Text>;
}

export function productPrice(product: CardProduct) {
  return { price: product.minPricePaise, originalPrice: product.compareAtPricePaise,
    hasMultipleVariants: product.variantCount > 1 };
}

export function productOfferLabel(product: CardProduct): string | null {
  const price = product.minPricePaise;
  const original = product.compareAtPricePaise;
  if (price === null || original === null || original <= price) return null;
  const offer = 'offer' in product ? product.offer as ProductOffer | null | undefined : null;
  return product.discountLabel || offer?.discountLabel || `${formatInr(original - price)} OFF`;
}
