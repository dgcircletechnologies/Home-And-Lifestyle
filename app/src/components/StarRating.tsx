import React from 'react';
import { Pressable, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';

export type StarRatingProps = { rating: number; onChange?: (rating: number) => void; size?: number; count?: number };
export function StarRating({ rating, onChange, size = 20, count }: StarRatingProps) {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
    accessibilityLabel={`${rating.toFixed(1)} out of 5 stars${count !== undefined ? ` from ${count} reviews` : ''}`}>
    {[1, 2, 3, 4, 5].map(value => {
      const filled = value <= rounded;
      const color = filled ? theme.colors.accent : theme.colors.inkMuted;
      const icon = <Star color={color} fill={filled ? color : 'none'} size={Math.max(12, size - 2)} strokeWidth={1.7} />;
      return onChange ? <Pressable key={value} accessibilityRole="button"
        accessibilityLabel={`Rate ${value} ${value === 1 ? 'star' : 'stars'}`} accessibilityState={{ selected: value === rating }}
        hitSlop={5} onPress={() => onChange(value)} style={{ minWidth: 34, minHeight: 40, alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </Pressable> : <View key={value}>{icon}</View>;
    })}
    {count !== undefined ? <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary,
      marginLeft: 4, fontVariant: ['tabular-nums'] }}>({count})</AppText> : null}
  </View>;
}
