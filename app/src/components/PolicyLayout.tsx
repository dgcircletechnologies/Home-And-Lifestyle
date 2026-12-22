import React, { type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { theme } from '../config/theme';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AppText } from './AppText';
import { BreadcrumbHeader } from './BreadcrumbHeader';
import { AppFooter } from './AppFooter';
import { useTabBarClearance } from './TabBar';
import { EditorialHeading } from './EditorialHeading';
export function PolicyLayout({ title, subtitle, eyebrow, children }: { title: string; subtitle: string; eyebrow?: string; children: ReactNode }) {
  const tabBarClearance = useTabBarClearance();
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <AmbientBackdrop /><BreadcrumbHeader title={title} items={[{ label: title }]} />
    <ScrollView contentContainerStyle={{ paddingBottom: tabBarClearance }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 15, paddingBottom: 44 }}>
        <AppText variant="eyebrow">{eyebrow || 'GOOD TO KNOW'}</AppText>
        <View style={{ marginTop: 8 }}><EditorialHeading title={title} /></View>
        <AppText variant="body" style={{ marginTop: 8, marginBottom: 14 }}>{subtitle}</AppText>
        {children}
      </View>
      <AppFooter />
    </ScrollView>
  </View>;
}
