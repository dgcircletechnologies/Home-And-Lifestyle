import React, { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';

export type FormFieldProps = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  label: string; value: string; onChangeText: (value: string) => void; error?: string | null; hint?: string; compact?: boolean;
  fieldHeight?: number; labelFontSize?: number; inputFontSize?: number; labelGap?: number; labelWeight?: 'medium' | 'semibold';
};
export function FormField({ label, value, onChangeText, error, hint, compact = false, fieldHeight, labelFontSize, inputFontSize, labelGap, labelWeight = 'semibold', ...props }: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  return <View style={{ gap: labelGap ?? (compact ? 4 : 6) }}>
    <AppText variant="navLabel" style={{ fontFamily: labelWeight === 'medium' ? theme.fonts.manropeMedium : theme.fonts.manropeSemiBold, ...(labelFontSize && { fontSize: labelFontSize, lineHeight: labelFontSize * 1.2 }) }}>{label}</AppText>
    <TextInput {...props} value={value} onChangeText={onChangeText}
      onFocus={event => { setFocused(true); props.onFocus?.(event); }}
      onBlur={event => { setFocused(false); props.onBlur?.(event); }}
      accessibilityLabel={label} placeholderTextColor={theme.colors.inkMuted}
      selectionColor={theme.colors.accent}
      style={[{ minHeight: fieldHeight ?? (compact ? 42 : 48), height: fieldHeight, paddingHorizontal: 13, paddingVertical: fieldHeight ? 0 : compact ? 7 : 10,
        borderRadius: theme.radii.md, borderWidth: 1, borderColor: error ? theme.colors.error
          : focused ? theme.colors.accent : theme.colors.borderStrong,
        backgroundColor: theme.colors.surface, color: theme.colors.ink,
        fontFamily: theme.fonts.manropeRegular, fontSize: inputFontSize ?? 15 }, props.style]} />
    {error ? <AppText variant="navLabel" style={{ color: theme.colors.error, fontSize: 12 }}>{error}</AppText>
      : hint ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontSize: 12 }}>{hint}</AppText> : null}
  </View>;
}
