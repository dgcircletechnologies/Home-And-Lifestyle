import React, { useState } from 'react';
import { FlatList, Pressable, View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Heart, ShoppingBag } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { useWishlist } from '../state/WishlistContext';
import { useCart } from '../state/CartContext';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { StorefrontImage } from '../components/StorefrontVisuals';
import { WishlistHeart } from '../components/WishlistHeart';
import { WishlistGridSkeleton } from '../components/Skeletons';
import { ProductCardPriceRow, ProductOfferRibbon, ProductRatingBadge } from '../components/ProductCard';
import { useTabBarClearance } from '../components/TabBar';
import { EditorialHeading } from '../components/EditorialHeading';

export function WishlistScreen() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - 28 - 12) / 2);
  const wishlist = useWishlist(); const cart = useCart(); const clearance = useTabBarClearance();
  const [busy, setBusy] = useState<string | null>(null); const [error, setError] = useState<string | null>(null);
  const move = async (item: typeof wishlist.items[number]) => {
    const product = item.product;
    if (product.variantCount !== 1) { navigation.navigate('ProductDetail', { slug: product.slug }); return; }
    const variant = product.variants.find(value => value.stockQuantity > 0);
    if (!variant) return;
    setBusy(item.productId); setError(null);
    try { await cart.addItem(variant.id, 1); await wishlist.remove(item.productId); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not move this piece.'); }
    finally { setBusy(null); }
  };
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="My Wishlist" items={[{ label: 'My Wishlist' }]} />
    <View style={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16, alignItems: 'flex-start' }}>
      <EditorialHeading title="Your Wishlist" />
      <AppText variant="body" style={{ textAlign: 'left' }}>{wishlist.count} {wishlist.count === 1 ? 'piece' : 'pieces'} saved</AppText>
      {(error || wishlist.error) ? <AppText variant="body" style={{ color: theme.colors.error, textAlign: 'left' }}>{error || wishlist.error}</AppText> : null}
    </View>
    <FlatList data={wishlist.items} keyExtractor={item => item.productId} numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: clearance, gap: 12 }}
      refreshing={wishlist.loading} onRefresh={() => void wishlist.refresh()}
      ListEmptyComponent={wishlist.loading ? <WishlistGridSkeleton count={4} /> : <View style={{ alignItems: 'center', padding: 32, backgroundColor: theme.colors.surface, borderRadius: 18 }}><Heart size={34} color={theme.colors.accent}/><AppText variant="sectionHeading" style={{ marginTop: 12 }}>Your wishlist is waiting</AppText><Pressable onPress={() => navigation.navigate('Main', { screen: 'Shop' })} style={{ marginTop: 16, backgroundColor: theme.colors.accent, padding: 13, borderRadius: 30 }}><AppText variant="navLabel" style={{ color: '#FFFFFF' }}>Explore Collection →</AppText></Pressable></View>}
      renderItem={({ item }) => <View style={{ width: cardWidth, backgroundColor: theme.colors.surface, borderRadius: 16, opacity: busy === item.productId ? 0.65 : 1, ...theme.shadows.card }}>
        <View style={{ position: 'relative' }}>
          <Pressable onPress={() => navigation.navigate('ProductDetail', { slug: item.product.slug })} style={{ aspectRatio: 1, width: '100%', overflow: 'hidden', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}><StorefrontImage image={item.product.image} alt={item.product.name} style={{ flex: 1, borderTopLeftRadius: 16, borderTopRightRadius: 16 }} />
            <View style={{ position: 'absolute', right: 8, top: 8, zIndex: 4 }}><WishlistHeart productId={item.productId} name={item.product.name} size={21} /></View>
            {!item.product.available ? <AppText variant="navLabel" style={{ position: 'absolute', bottom: 8, left: 8, backgroundColor: '#FFFFFF', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 999, fontSize: 10 }}>Out of stock</AppText> : null}
            {item.product.discountLabel ? <ProductOfferRibbon label={item.product.discountLabel} /> : null}
          </Pressable>
          <ProductRatingBadge product={item.product} />
        </View>
        <View style={{ paddingHorizontal: 10, paddingTop: 10, paddingBottom: 10, gap: 4 }}><AppText variant="cardTitle" numberOfLines={1} ellipsizeMode="tail" style={{ fontSize: 13, lineHeight: 17 }}>{item.product.name}</AppText><View style={{ marginTop: 4, marginBottom: 6 }}><ProductCardPriceRow price={item.product.minPricePaise} originalPrice={item.product.compareAtPricePaise} /></View>
          <Pressable accessibilityRole="button" accessibilityLabel={item.product.variantCount === 1 ? 'Move to cart' : 'Choose options'} disabled={!item.product.available || busy === item.productId} onPress={() => void move(item)} style={{ width: '100%', minHeight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 10, backgroundColor: theme.colors.accent, borderRadius: 999, opacity: item.product.available ? 1 : 0.5 }}><ShoppingBag size={14} color="#FFFFFF" weight="regular" /><AppText variant="navLabel" numberOfLines={1} style={{ color: '#FFFFFF', fontSize: 11.5, lineHeight: 15, flexShrink: 0 }}>{item.product.variantCount === 1 ? 'Move to Cart' : 'Choose Options'}</AppText></Pressable></View>
      </View>} />
  </View>;
}
