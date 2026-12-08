import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';

export type LoadingStateProps = { label?: string };

export function LoadingState({ label = 'Preparing the shop…' }: LoadingStateProps) {
  return <View accessibilityRole="progressbar" style={{ flex: 1, minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.md, padding: theme.spacing.lg, backgroundColor: theme.colors.background }}><ActivityIndicator size="large" color={theme.colors.accent} /><AppText variant="bodyMedium" style={{ textAlign: 'center' }}>{label}</AppText></View>;
}
