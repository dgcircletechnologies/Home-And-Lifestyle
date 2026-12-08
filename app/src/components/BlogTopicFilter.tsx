import React from 'react';
import { Pressable, ScrollView } from 'react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';

export type BlogTopicFilterProps = { topics: string[]; selected: string;
  onSelect: (topic: string) => void };
export function BlogTopicFilter({ topics, selected, onSelect }: BlogTopicFilterProps) {
  const unique = [...new Set(topics.map(topic => topic.trim()).filter(Boolean))];
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Blog topics"
    contentContainerStyle={{ paddingVertical: 5, gap: 8, alignItems: 'center' }}>
    {['', ...unique].map(topic => {
      const active = selected === topic;
      return <Pressable key={topic || 'all'} accessibilityRole="button"
        accessibilityState={{ selected: active }} onPress={() => onSelect(topic)}
        style={{ minHeight: 38, paddingHorizontal: 15, borderRadius: theme.radii.pill,
          borderWidth: 1, borderColor: active ? theme.colors.ink : theme.colors.border,
          backgroundColor: active ? theme.colors.ink : theme.colors.surface,
          alignItems: 'center', justifyContent: 'center' }}>
        <AppText variant="navLabel" style={{ color: active ? theme.colors.creamText : theme.colors.ink,
          fontFamily: active ? theme.fonts.manropeSemiBold : theme.fonts.manropeMedium }}>
          {topic || 'All Stories'}</AppText>
      </Pressable>;
    })}
  </ScrollView>;
}
