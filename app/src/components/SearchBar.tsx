import React, { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { MagnifyingGlass, X } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { AnimatedIconButton } from './AnimatedIconButton';

export type SearchBarProps = Pick<TextInputProps, 'autoFocus' | 'onSubmitEditing' | 'testID'> & {
  value: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
  onSearch?: () => void;
};

export function SearchBar({ value, onChangeText, onClear, onSearch, ...props }: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  return <View style={{ height: 50, flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.colors.surface, borderRadius: theme.radii.pill,
    borderWidth: 1, borderColor: focused ? theme.colors.accent : theme.colors.borderStrong }}>
    {onSearch ? <AnimatedIconButton accessibilityRole="button" accessibilityLabel="Search products"
      onPress={onSearch} hitSlop={4} size={42} style={{ marginLeft: 4 }}>
      <MagnifyingGlass color={theme.colors.inkSecondary} size={19} weight="regular" />
    </AnimatedIconButton> : <MagnifyingGlass color={theme.colors.inkSecondary} size={19} weight="regular" style={{ marginLeft: 16 }} />}
    <TextInput {...props} value={value} onChangeText={onChangeText}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      accessibilityLabel="Search products" placeholder="Search products"
      placeholderTextColor={theme.colors.inkMuted} returnKeyType="search" autoCorrect={false}
      maxLength={80} selectionColor={theme.colors.accent}
      style={{ flex: 1, height: 48, minWidth: 0, paddingHorizontal: 11,
        color: theme.colors.ink, fontFamily: theme.fonts.manropeMedium, fontSize: 15 }} />
    {value.length > 0 ? <AnimatedIconButton accessibilityRole="button" accessibilityLabel="Clear search"
      onPress={onClear} hitSlop={4} size={42} style={{ marginRight: 4 }}>
      <X color={theme.colors.inkSecondary} size={18} weight="regular" />
    </AnimatedIconButton> : null}
  </View>;
}
