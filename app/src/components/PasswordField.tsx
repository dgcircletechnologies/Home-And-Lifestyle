import React, { useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { Eye, EyeSlash } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';

export type PasswordFieldProps = Omit<TextInputProps, 'value' | 'onChangeText' | 'secureTextEntry'> & {
  label: string; value: string; onChangeText: (value: string) => void; error?: string | null; hint?: string; compact?: boolean;
  fieldHeight?: number; labelFontSize?: number; inputFontSize?: number; labelGap?: number; labelWeight?: 'medium' | 'semibold';
};
export function PasswordField({ label, value, onChangeText, error, hint, compact = false, fieldHeight, labelFontSize, inputFontSize, labelGap, labelWeight = 'semibold', ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return <View style={{ gap: labelGap ?? (compact ? 4 : 6) }}>
    <AppText variant="navLabel" style={{ fontFamily: labelWeight === 'medium' ? theme.fonts.manropeMedium : theme.fonts.manropeSemiBold, ...(labelFontSize && { fontSize: labelFontSize, lineHeight: labelFontSize * 1.2 }) }}>{label}</AppText>
    <View style={{ minHeight: fieldHeight ?? (compact ? 42 : 48), height: fieldHeight, flexDirection: 'row', alignItems: 'center',
      borderRadius: theme.radii.md, borderWidth: 1, borderColor: error ? theme.colors.error
        : focused ? theme.colors.accent : theme.colors.borderStrong,
      backgroundColor: theme.colors.surface }}>
      <TextInput {...props} value={value} onChangeText={onChangeText} secureTextEntry={!visible}
        onFocus={event => { setFocused(true); props.onFocus?.(event); }}
        onBlur={event => { setFocused(false); props.onBlur?.(event); }}
        accessibilityLabel={label} placeholderTextColor={theme.colors.inkMuted}
        selectionColor={theme.colors.accent}
        style={[{ flex: 1, minWidth: 0, minHeight: fieldHeight ?? (compact ? 40 : 46), height: fieldHeight, paddingHorizontal: 13,
          paddingVertical: fieldHeight ? 0 : compact ? 7 : 10, color: theme.colors.ink,
          fontFamily: theme.fonts.manropeRegular, fontSize: inputFontSize ?? 15 }, props.style]} />
      <Pressable accessibilityRole="button" accessibilityLabel={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
        onPress={() => setVisible(current => !current)} style={{ minWidth: 44, minHeight: fieldHeight ?? (compact ? 40 : 44),
          alignItems: 'center', justifyContent: 'center', paddingRight: 7 }}>
        {visible ? <EyeSlash color={theme.colors.accent} size={20} weight="regular" />
          : <Eye color={theme.colors.accent} size={20} weight="regular" />}
      </Pressable>
    </View>
    {error ? <AppText variant="navLabel" style={{ color: theme.colors.error, fontSize: 12 }}>{error}</AppText>
      : hint ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontSize: 12 }}>{hint}</AppText> : null}
  </View>;
}
