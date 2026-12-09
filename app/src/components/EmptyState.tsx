import React from 'react';
import { View } from 'react-native';
import { Leaf } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

export type EmptyStateProps = { title?: string; message: string; actionLabel?: string; onAction?: () => void };

export function EmptyState({ title = 'Nothing here yet', message, actionLabel, onAction }: EmptyStateProps) {
  return <View style={{ flex: 1, minHeight: 220, alignItems: 'center', justifyContent: 'center', padding: theme.spacing.lg, backgroundColor: theme.colors.background }}><View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: theme.radii.lg, backgroundColor: theme.colors.surfaceMuted }}><Leaf color={theme.colors.accent} size={26} weight="regular" /></View><AppText variant="sectionHeading" style={{ marginTop: theme.spacing.md, textAlign: 'center' }}>{title}</AppText><AppText variant="body" style={{ marginTop: theme.spacing.sm, textAlign: 'center' }}>{message}</AppText>{actionLabel && onAction && <AppButton onPress={onAction} style={{ marginTop: theme.spacing.lg }}>{actionLabel}</AppButton>}</View>;
}
