import React from 'react';
import { Dimensions, ScrollView, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { StoreSettings } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { EditorialHeading } from './EditorialHeading';
export function WhyShopWithUsSection({ settings }: { settings: StoreSettings | null }) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const cards = [
    ['01', 'Shipping Included', 'Shipping is included in the cost of every piece.'],
    ['02', 'Online Support', settings?.businessHours ? `Here to help during ${settings.businessHours.replace(/Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/g, day => ({ Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed', Thursday: 'Thu', Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun' })[day as 'Monday'] ?? day)}.` : 'Here to help with your questions.'],
    ['03', 'Secure Payments', 'Pay online through Razorpay at checkout.'],
    ['04', 'Thoughtful Packaging', 'Each piece is packed with care for its journey.'],
  ];
  const width = Math.min(Dimensions.get('window').width * 0.72, 280);
  return <View style={{ paddingVertical: 25, backgroundColor: theme.colors.backgroundAlt }}>
    <View style={{ paddingHorizontal: 16, gap: 8 }}>
      <AppText variant="eyebrow">THE LITTLE EXTRAS</AppText>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <EditorialHeading title={`Why Shop With\n${settings?.storeName || 'Us'}?`} size={20} />
        </View>
        <AppButton
          size="sm"
          onPress={() => navigation.navigate('Main', { screen: 'Shop' })}
          style={{ flexShrink: 0, alignSelf: 'center' }}
          textStyle={{ fontSize: 12 }}
        >
          Shop Now →
        </AppButton>
      </View>
    </View>
    <ScrollView horizontal directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 18, gap: 12 }}>
      {cards.map(([number, title, copy]) => <View key={number} style={{ width, minHeight: 190, padding: 19, backgroundColor: theme.colors.surface,
        borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.xl, ...theme.shadows.card }}>
        <View style={{ width: 38, height: 38, borderRadius: theme.radii.md, backgroundColor: theme.colors.surfaceMuted,
          justifyContent: 'center', alignItems: 'center' }}><AppText variant="navLabel" style={{ color: theme.colors.accent }}>{number}</AppText></View>
        <AppText variant="sectionHeading" style={{ fontSize: 25, lineHeight: 29, marginTop: 14 }}>{title}</AppText>
        <AppText variant="body" style={{ fontSize: 13, lineHeight: 20, marginTop: 5 }}>{copy}</AppText>
      </View>)}
    </ScrollView>
  </View>;
}
