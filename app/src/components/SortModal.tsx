import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';
import { type BrowseSort, sortOptions } from './browseFilters';

export type SortModalProps = { visible: boolean; value: BrowseSort; onSelect: (value: BrowseSort) => void; onClose: () => void };
export function SortModal({ visible, value, onSelect, onClose }: SortModalProps) {
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
    <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss sorting" onPress={onClose} style={{ flex: 1 }} />
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: theme.colors.background,
        borderTopLeftRadius: theme.radii.xl, borderTopRightRadius: theme.radii.xl, overflow: 'hidden' }}>
        <AppText variant="sectionHeading" style={{ fontSize: 30, paddingHorizontal: 20, paddingTop: 17, paddingBottom: 8 }}>Sort by</AppText>
        {sortOptions.map(option => <Pressable key={option.value} accessibilityRole="radio"
          accessibilityState={{ selected: value === option.value }} onPress={() => { onSelect(option.value); onClose(); }}
          style={{ minHeight: 53, paddingHorizontal: 21, flexDirection: 'row', alignItems: 'center',
            justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: theme.colors.border }}>
          <AppText variant="bodyMedium" style={{ color: theme.colors.ink,
            fontFamily: value === option.value ? theme.fonts.manropeSemiBold : theme.fonts.manropeMedium }}>
            {option.label}
          </AppText>
          {value === option.value ? <Check color={theme.colors.accent} size={19} weight="regular" /> : null}
        </Pressable>)}
      </SafeAreaView>
    </View>
  </Modal>;
}
