import React from 'react';
import { Pressable, View } from 'react-native';
import { theme } from '../config/theme';
import type { BlogPost } from '../types';
import { AppText } from './AppText';
import { StorefrontImage } from './StorefrontVisuals';
import { formatIst } from './orderDisplay';

export type BlogCardProps = { post: BlogPost; onPress: (post: BlogPost) => void };
export function BlogCard({ post, onPress }: BlogCardProps) {
  return <Pressable accessibilityRole="link" accessibilityLabel={`Read ${post.title}`}
    onPress={() => onPress(post)} style={{ backgroundColor: theme.colors.surface,
      borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.xl,
      overflow: 'hidden', ...theme.shadows.card }}>
    <StorefrontImage image={post.coverImageUrl ? { url: post.coverImageUrl, altText: post.title } : null}
      alt={post.title} style={{ width: '100%', aspectRatio: 1.6 }} />
    <View style={{ padding: 17, alignItems: 'flex-start', gap: 8 }}>
      {post.category ? <View style={{ paddingHorizontal: 10, paddingVertical: 4,
        borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.background }}>
        <AppText variant="eyebrow" style={{ fontSize: 10, lineHeight: 14,
          letterSpacing: 1 }}>{post.category}</AppText>
      </View> : null}
      <AppText variant="sectionHeading" numberOfLines={2} style={{ fontFamily: theme.fonts.cormorantBold,
        fontSize: 29, lineHeight: 32 }}>{post.title}</AppText>
      <AppText variant="body" numberOfLines={3} style={{ fontSize: 14, lineHeight: 22 }}>
        {post.excerpt}</AppText>
      <AppText variant="navLabel" style={{ color: theme.colors.inkMuted,
        fontSize: 12, fontVariant: ['tabular-nums'], marginTop: 4 }}>
        {post.publishedAt ? `${formatIst(post.publishedAt)} · ` : ''}{post.readTimeMinutes} min read
      </AppText>
    </View>
  </Pressable>;
}
