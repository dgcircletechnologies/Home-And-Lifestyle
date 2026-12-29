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
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: theme.colors.white,
        borderTopLeftRadius: theme.radii.xl, borderTopRightRadius: theme.radii.xl, overflow: 'hidden' }}>
        <AppText variant="cardTitle" style={{ fontSize: 17, lineHeight: 22, fontFamily: theme.fonts.manropeSemiBold,
          color: theme.colors.charcoal, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 10 }}>Sort By</AppText>
        {sortOptions.map(option => {
          const active = value === option.value;
          return <Pressable key={option.value} accessibilityRole="radio"
            accessibilityState={{ selected: active }} onPress={() => { onSelect(option.value); onClose(); }}
            style={{ minHeight: 44, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', alignItems: 'center',
              justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: theme.colors.border,
              backgroundColor: active ? '#FAF6F1' : 'transparent' }}>
            <AppText variant="bodyMedium" style={{ fontSize: active ? 14 : 13.5, lineHeight: 19,
              color: active ? '#4C341E' : theme.colors.charcoal,
              fontFamily: active ? theme.fonts.manropeMedium : theme.fonts.manropeRegular }}>
              {option.label}
            </AppText>
            {active ? <Check color={theme.colors.accent} size={18} weight="regular" /> : null}
          </Pressable>;
        })}
      </SafeAreaView>
    </View>
  </Modal>;
}
