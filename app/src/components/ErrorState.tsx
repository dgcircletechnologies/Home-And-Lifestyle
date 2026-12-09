import React from 'react';
import { View } from 'react-native';
import { WarningCircle } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

export type ErrorStateProps = { title?: string; message?: string; onRetry?: () => void };

export function ErrorState({ title = 'We hit a small snag', message = 'Something went wrong. Please try again.', onRetry }: ErrorStateProps) {
  return <View style={{ flex: 1, minHeight: 220, alignItems: 'center', justifyContent: 'center', padding: theme.spacing.lg, backgroundColor: theme.colors.background }}><View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: theme.radii.lg, backgroundColor: theme.colors.surfaceMuted }}><WarningCircle color={theme.colors.accent} size={26} weight="regular" /></View><AppText variant="sectionHeading" style={{ marginTop: theme.spacing.md, textAlign: 'center' }}>{title}</AppText><AppText variant="body" style={{ marginTop: theme.spacing.sm, textAlign: 'center' }}>{message}</AppText>{onRetry && <AppButton onPress={onRetry} style={{ marginTop: theme.spacing.lg }}>Try Again</AppButton>}</View>;
}
