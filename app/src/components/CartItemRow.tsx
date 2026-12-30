import React from 'react';
import { Pressable, View } from 'react-native';
import { Minus, Plus, Trash } from 'phosphor-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { CartLine } from '../types';
import { AnimatedIconButton } from './AnimatedIconButton';
import { AppText } from './AppText';
import { GiftWrapOption } from './GiftWrapOption';
import { formatInr, PriceDisplay } from './PriceDisplay';
import { StorefrontImage } from './StorefrontVisuals';

export type CartItemRowProps = { item: CartLine; busy?: boolean;
  onQuantity: (quantity: number) => void; onRemove: () => void;
  onGiftChange: (enabled: boolean, message: string | null) => Promise<void>;
  registerGiftFlush?: (key: string, flush: () => Promise<void>) => () => void };
export function CartItemRow({ item, busy = false, onQuantity, onRemove,
  onGiftChange, registerGiftFlush }: CartItemRowProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const product = item.product;
  const stock = item.variant?.stockQuantity ?? 0;
  const warning = item.warning ?? (stock <= 0 ? 'Out of stock. Remove this item.'
    : item.quantity > stock ? `Only ${stock} available. Adjust the quantity.` : null);
  const openProduct = () => { if (product) navigation.navigate('ProductDetail', { slug: product.slug }); };
  const attrs = Array.isArray(item.variant?.attributes)
    ? item.variant.attributes.filter(attribute => attribute.title && attribute.value)
      .map(attribute => `${attribute.title}: ${attribute.value}`).join(' · ') : '';
  return <View style={{ padding: 14, backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl, borderWidth: 1, borderColor: theme.colors.border,
    ...theme.shadows.card }}>
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
      <Pressable accessibilityRole="link" accessibilityLabel={`View ${product?.name ?? 'item'}`}
        disabled={!product} onPress={openProduct} style={{ width: 80, height: 80, aspectRatio: 1,
          borderRadius: theme.radii.md, overflow: 'hidden' }}>
        <StorefrontImage image={product?.image} alt={product?.name ?? 'Unavailable piece'} style={{ flex: 1 }} />
      </Pressable>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Pressable accessibilityRole="link" disabled={!product} onPress={openProduct}>
          <AppText variant="cardTitle" numberOfLines={2}>{product?.name ?? 'Unavailable piece'}</AppText>
        </Pressable>
        <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontSize: 11, marginTop: 2 }}>
          SKU {item.variant?.sku ?? 'unavailable'}
        </AppText>
        {attrs ? <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary,
          fontSize: 11, lineHeight: 17, marginTop: 3 }}>{attrs}</AppText> : null}
      </View>
    </View>
    <View style={{ alignItems: 'flex-end', marginTop: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        {item.effectiveUnitPricePaise < item.unitPricePaise ? <AppText variant="startsFrom"
          style={{ fontSize: 11, color: theme.colors.priceOriginalStrike,
            textDecorationLine: 'line-through', textDecorationColor: theme.colors.priceOriginalStrike,
            fontVariant: ['tabular-nums', 'lining-nums'] }}>
          {formatInr(item.unitPricePaise * item.quantity)}</AppText> : null}
        <AppText variant="price" style={{ color: '#4C341E', fontVariant: ['tabular-nums', 'lining-nums'] }}>
          {formatInr(item.effectiveUnitPricePaise * item.quantity)}
        </AppText>
      </View>
      {item.quantity > 1 ? <AppText variant="navLabel"
        style={{ fontSize: 11, color: theme.colors.inkMuted, fontVariant: ['tabular-nums', 'lining-nums'] }}>
        {formatInr(item.effectiveUnitPricePaise)} × {item.quantity}
      </AppText> : null}
    </View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
      <View accessibilityLabel={`Quantity for ${product?.name ?? 'item'}`} style={{ flexDirection: 'row',
        alignItems: 'center', borderWidth: 1, borderColor: theme.colors.borderStrong,
        borderRadius: theme.radii.pill, backgroundColor: theme.colors.surface }}>
        <AnimatedIconButton accessibilityRole="button" accessibilityLabel="Decrease quantity"
          accessibilityState={{ disabled: busy || item.quantity <= 1 }}
          disabled={busy || item.quantity <= 1} onPress={() => onQuantity(item.quantity - 1)}
          size={38} style={{ opacity: busy || item.quantity <= 1 ? 0.38 : 1 }}>
          <Minus color={theme.colors.ink} size={16} weight="regular" />
        </AnimatedIconButton>
        <AppText variant="navLabel" style={{ minWidth: 24, textAlign: 'center',
          fontFamily: theme.fonts.manropeBold, fontVariant: ['tabular-nums', 'lining-nums'] }}>{item.quantity}</AppText>
        <AnimatedIconButton accessibilityRole="button" accessibilityLabel="Increase quantity"
          accessibilityState={{ disabled: busy || stock <= 0 || item.quantity >= stock }}
          disabled={busy || stock <= 0 || item.quantity >= stock}
          onPress={() => onQuantity(item.quantity + 1)}
          size={38} style={{ opacity: busy || stock <= 0 || item.quantity >= stock ? 0.38 : 1 }}>
          <Plus color={theme.colors.ink} size={16} weight="regular" />
        </AnimatedIconButton>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${product?.name ?? 'item'}`}
        accessibilityState={{ disabled: busy }} disabled={busy} onPress={onRemove}
        style={{ minHeight: 40, paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Trash color={theme.colors.accent} size={15} weight="regular" />
        <AppText variant="navLabel" style={{ color: theme.colors.accent,
          fontFamily: theme.fonts.manropeSemiBold }}>Remove</AppText>
      </Pressable>
    </View>
    {warning ? <View style={{ alignSelf: 'flex-start', marginTop: 12, paddingHorizontal: 10,
      paddingVertical: 6, borderRadius: theme.radii.pill, backgroundColor: theme.colors.surfaceMuted }}>
      <AppText variant="navLabel" style={{ color: theme.colors.error, fontSize: 11 }}>{warning}</AppText>
    </View> : null}
    <GiftWrapOption item={item} disabled={busy} onChange={onGiftChange} registerFlush={registerGiftFlush} />
  </View>;
}
