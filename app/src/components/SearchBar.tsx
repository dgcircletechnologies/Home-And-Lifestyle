import React, { useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { theme } from '../config/theme';

export type SearchBarProps = Pick<TextInputProps, 'autoFocus' | 'onSubmitEditing' | 'testID'> & {
  value: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
};

export function SearchBar({ value, onChangeText, onClear, ...props }: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  return <View style={{ height: 50, flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.colors.surface, borderRadius: theme.radii.pill,
    borderWidth: 1, borderColor: focused ? theme.colors.accent : theme.colors.borderStrong }}>
    <Search color={theme.colors.inkSecondary} size={19} strokeWidth={1.7} style={{ marginLeft: 16 }} />
    <TextInput {...props} value={value} onChangeText={onChangeText}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      accessibilityLabel="Search products" placeholder="Search products"
      placeholderTextColor={theme.colors.inkMuted} returnKeyType="search" autoCorrect={false}
      maxLength={80} selectionColor={theme.colors.accent}
      style={{ flex: 1, height: 48, minWidth: 0, paddingHorizontal: 11,
        color: theme.colors.ink, fontFamily: theme.fonts.manropeMedium, fontSize: 15 }} />
    {value.length > 0 ? <Pressable accessibilityRole="button" accessibilityLabel="Clear search"
      onPress={onClear} hitSlop={4} style={({ pressed }) => ({ width: 42, height: 42,
        marginRight: 4, borderRadius: theme.radii.pill, alignItems: 'center', justifyContent: 'center',
        backgroundColor: pressed ? theme.colors.surfaceMuted : 'transparent' })}>
      <X color={theme.colors.inkSecondary} size={18} strokeWidth={1.7} />
    </Pressable> : null}
  </View>;
}
