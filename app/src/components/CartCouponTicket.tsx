import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Check, ChevronRight, Percent } from 'lucide-react-native';
import { theme } from '../config/theme';
import type { Cart } from '../types';
import { useCart } from '../state/CartContext';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

export function CartCouponTicket({
  summary,
  onOpenOffers,
}: {
  summary: Cart;
  onApplied?: (cart: Cart) => void;
  onOpenOffers?: () => void;
}) {
  const cart = useCart();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const applied = summary.coupon?.valid ? summary.coupon : null;
  const savings = applied ? summary.couponDiscountPaise : 0;

  const remove = async () => {
    if (busy || !applied) return;
    setBusy(true);
    setError('');
    try {
      await cart.removeCoupon();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Coupon could not be removed.');
    } finally {
      setBusy(false);
    }
  };

  if (applied) {
    return (
      <View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${applied.code} applied, tap to view or change offers`}
          onPress={onOpenOffers}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: 'rgba(139, 94, 60, 0.4)',
            backgroundColor: pressed ? '#E7EFE4' : '#F2F6F0',
          })}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: '#E2ECE0',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Check size={16} color="#15803D" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <AppText
                numberOfLines={1}
                style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 13, lineHeight: 17, color: '#25221F' }}
              >
                {applied.code} applied
              </AppText>
              <AppText
                numberOfLines={1}
                style={{
                  fontFamily: theme.fonts.manropeMedium,
                  fontSize: 11,
                  lineHeight: 15,
                  color: '#15803D',
                  fontVariant: ['tabular-nums', 'lining-nums'],
                }}
              >
                You saved {formatInr(savings)}
              </AppText>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove coupon ${applied.code}`}
              disabled={busy}
              hitSlop={8}
              onPress={(event) => {
                event.stopPropagation();
                void remove();
              }}
            >
              <AppText
                style={{
                  fontFamily: theme.fonts.manropeSemiBold,
                  fontSize: 12,
                  lineHeight: 16,
                  color: '#A63D32',
                  textDecorationLine: 'underline',
                }}
              >
                Remove
              </AppText>
            </Pressable>
            <ChevronRight size={16} color="#8B5E3C" />
          </View>
        </Pressable>
        {error ? (
          <AppText accessibilityRole="alert" style={{ color: theme.colors.error, fontSize: 11, marginTop: 6 }}>
            {error}
          </AppText>
        ) : null}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Coupons and Offers, view available offers"
      onPress={onOpenOffers}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5D6C4',
        backgroundColor: pressed ? '#EFE5D8' : '#FAF6F1',
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: '#EFE5D8',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Percent size={16} color="#4C341E" />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText
            numberOfLines={1}
            style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 15, lineHeight: 19, color: '#25221F' }}
          >
            Coupons &amp; Offers
          </AppText>
          <AppText
            numberOfLines={1}
            style={{ fontFamily: theme.fonts.manropeRegular, fontSize: 12, lineHeight: 16, color: '#887D70' }}
          >
            View available offers
          </AppText>
        </View>
      </View>
      <ChevronRight size={16} color="#8B5E3C" />
    </Pressable>
  );
}
