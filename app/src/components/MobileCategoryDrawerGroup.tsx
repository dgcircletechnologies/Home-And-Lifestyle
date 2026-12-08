import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../config/theme';

export type MobileCategoryDrawerGroupProps = { name?: string };

export function MobileCategoryDrawerGroup({ name = 'MobileCategoryDrawerGroup' }: MobileCategoryDrawerGroupProps) {
  return <SafeAreaView style={{ backgroundColor: theme.colors.background }}><View style={{ padding: theme.spacing.md, borderColor: theme.colors.border, borderWidth: 1, borderRadius: theme.spacing.sm, backgroundColor: theme.colors.surface }}><Text style={{ color: theme.colors.ink, fontFamily: theme.typography.display, fontSize: 18 }}>{name}</Text><Text style={{ marginTop: theme.spacing.xs, color: theme.colors.muted }}>Placeholder — Pending implementation</Text></View></SafeAreaView>;
}
