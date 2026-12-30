import React from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'phosphor-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AnimatedIconButton } from './AnimatedIconButton';
import { AppText } from './AppText';

export type BreadcrumbItem = { label: string; onPress?: () => void };
export type BreadcrumbHeaderProps = { title: string; items: BreadcrumbItem[]; showTitle?: boolean; compact?: boolean };

export function BreadcrumbHeader({ title, items, showTitle = true, compact = false }: BreadcrumbHeaderProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const back = () => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Main', { screen: 'Home' });
  const crumbs: BreadcrumbItem[] = [
    { label: 'Home', onPress: () => navigation.navigate('Main', { screen: 'Home' }) },
    ...items,
  ];
  return <SafeAreaView edges={['top']} style={{ backgroundColor: theme.colors.background }}>
    <View style={{ minHeight: 52, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center',
      borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
      <AnimatedIconButton onPress={back} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={4} size={44}>
        <ArrowLeft color={theme.colors.ink} size={20} weight="regular" />
      </AnimatedIconButton>
      {showTitle ? <AppText variant="navLabel" numberOfLines={1} style={{ marginLeft: 5,
        fontFamily: theme.fonts.manropeSemiBold, fontSize: 14, flex: 1 }}>{title}</AppText> : null}
    </View>
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'nowrap', paddingHorizontal: 16,
      paddingTop: compact ? 4 : 6, paddingBottom: compact ? 2 : 4, overflow: 'hidden' }} accessibilityLabel="Breadcrumb">
      {crumbs.map((crumb, index) => <React.Fragment key={`${crumb.label}-${index}`}>
        {index > 0 ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontSize: 11, lineHeight: 15, marginHorizontal: 5, flexShrink: 0 }}>/</AppText> : null}
        {crumb.onPress ? <Pressable onPress={crumb.onPress} accessibilityRole="link" accessibilityLabel={crumb.label}
          hitSlop={5} style={{ flexShrink: index === 0 ? 0 : 1, maxWidth: index === 0 ? undefined : '34%' }}>
          <AppText variant="navLabel" numberOfLines={1} ellipsizeMode="tail"
            style={{ color: theme.colors.inkSecondary, fontSize: 11, lineHeight: 15 }}>
            {crumb.label}
          </AppText>
        </Pressable> : <AppText variant="navLabel" numberOfLines={1}
          ellipsizeMode="tail" style={{ color: theme.colors.ink, fontFamily: theme.fonts.manropeSemiBold,
            fontSize: 11, lineHeight: 15, flex: 1, minWidth: 0 }}>
          {crumb.label}
        </AppText>}
      </React.Fragment>)}
    </View>
  </SafeAreaView>;
}
