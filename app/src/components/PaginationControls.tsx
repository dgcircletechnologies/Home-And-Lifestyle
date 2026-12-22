import React from 'react';
import { View } from 'react-native';
import { theme } from '../config/theme';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

export type PaginationControlsProps = { page: number; totalPages: number; loading?: boolean;
  error?: string | null; onLoadMore: () => void };
export function PaginationControls({ page, totalPages, loading = false, error, onLoadMore }: PaginationControlsProps) {
  if (page >= totalPages) return null;
  return <View style={{ alignItems: 'center', gap: 9, paddingVertical: 20 }}>
    {error ? <AppText variant="navLabel" style={{ color: theme.colors.error, textAlign: 'center' }}>{error}</AppText> : null}
    <AppButton variant="outline" loading={loading} onPress={onLoadMore}>Load More</AppButton>
    <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontVariant: ['tabular-nums', 'lining-nums'] }}>
      Page {page} of {totalPages}
    </AppText>
  </View>;
}
