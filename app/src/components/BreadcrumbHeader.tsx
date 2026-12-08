import React from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AppText } from './AppText';

export type BreadcrumbItem = { label: string; onPress?: () => void };
export type BreadcrumbHeaderProps = { title: string; items: BreadcrumbItem[] };

export function BreadcrumbHeader({ title, items }: BreadcrumbHeaderProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const back = () => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Main', { screen: 'Home' });
  const crumbs: BreadcrumbItem[] = [
    { label: 'Home', onPress: () => navigation.navigate('Main', { screen: 'Home' }) },
    ...items,
  ];
  return <SafeAreaView edges={['top']} style={{ backgroundColor: theme.colors.background }}>
    <View style={{ minHeight: 52, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center',
      borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={4}
        style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
          borderRadius: theme.radii.pill, backgroundColor: pressed ? theme.colors.surfaceMuted : 'transparent' })}>
        <ArrowLeft color={theme.colors.ink} size={20} strokeWidth={1.7} />
      </Pressable>
      <AppText variant="navLabel" numberOfLines={1} style={{ marginLeft: 5,
        fontFamily: theme.fonts.manropeSemiBold, fontSize: 14, flex: 1 }}>{title}</AppText>
    </View>
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
      paddingTop: 9, paddingBottom: 3, overflow: 'hidden' }} accessibilityLabel="Breadcrumb">
      {crumbs.map((crumb, index) => <React.Fragment key={`${crumb.label}-${index}`}>
        {index > 0 ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, marginHorizontal: 7 }}> / </AppText> : null}
        {crumb.onPress ? <Pressable onPress={crumb.onPress} accessibilityRole="link" accessibilityLabel={crumb.label}
          hitSlop={5} style={{ flexShrink: 1, maxWidth: '38%' }}>
          <AppText variant="navLabel" numberOfLines={1} ellipsizeMode="tail"
            style={{ color: theme.colors.inkSecondary, fontSize: 12 }}>
            {crumb.label}
          </AppText>
        </Pressable> : <AppText variant="navLabel" numberOfLines={1}
          ellipsizeMode="tail" style={{ color: theme.colors.ink, fontFamily: theme.fonts.manropeSemiBold,
            fontSize: 12, flexShrink: 1 }}>
          {crumb.label}
        </AppText>}
      </React.Fragment>)}
    </View>
  </SafeAreaView>;
}
