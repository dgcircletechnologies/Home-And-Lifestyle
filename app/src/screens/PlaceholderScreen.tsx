import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../config/theme';

export function PlaceholderScreen({ title }: { title: string }) {
  return <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.spacing.lg }}><Text style={{ color: theme.colors.ink, fontFamily: theme.typography.display, fontSize: 26 }}>{title}</Text><Text style={{ marginTop: theme.spacing.sm, color: theme.colors.muted }}>Placeholder — Pending implementation</Text></View></SafeAreaView>;
}
