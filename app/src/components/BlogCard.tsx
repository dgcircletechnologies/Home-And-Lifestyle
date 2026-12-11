import React from 'react';
import { Pressable, View } from 'react-native';
import { Clock, Tag } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { BlogPost } from '../types';
import { AppText } from './AppText';
import { StorefrontImage } from './StorefrontVisuals';
import { formatIst } from './orderDisplay';

export type BlogCardProps = { post: BlogPost; onPress: (post: BlogPost) => void };
export function BlogCard({ post, onPress }: BlogCardProps) {
  return <Pressable accessibilityRole="link" accessibilityLabel={`Read ${post.title}`}
    onPress={() => onPress(post)} style={{ backgroundColor: theme.colors.surface,
      borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.lg,
      overflow: 'hidden', ...theme.shadows.card }}>
    <StorefrontImage image={post.coverImageUrl ? { url: post.coverImageUrl, altText: post.title } : null}
      alt={post.title} style={{ width: '100%', aspectRatio: 1.6 }} />
    <View style={{ padding: 17, alignItems: 'flex-start', gap: 8 }}>
      {post.category ? <View style={{ paddingHorizontal: 10, paddingVertical: 4,
        borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.background, maxWidth: '100%', flexDirection: 'row',
        alignItems: 'center', gap: 6 }}>
        <Tag size={14} color={theme.colors.ink} weight="regular" />
        <AppText variant="eyebrow" numberOfLines={1} style={{ fontSize: 10, lineHeight: 14,
          letterSpacing: 1, flexShrink: 1 }}>{post.category}</AppText>
      </View> : null}
      <AppText numberOfLines={2} style={{ fontFamily: theme.fonts.cormorantSemiBold,
        fontSize: 22, lineHeight: 28, color: theme.colors.charcoal }}>{post.title}</AppText>
      {post.excerpt ? <AppText numberOfLines={2} style={{ fontFamily: theme.fonts.manropeRegular,
        fontSize: 14, lineHeight: 22, color: theme.colors.inkSecondary }}>{post.excerpt}</AppText> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 4 }}>
        {post.publishedAt ? <AppText style={{ fontFamily: theme.fonts.manropeMedium, color: theme.colors.inkSecondary,
          fontSize: 13, lineHeight: 19 }}>{formatIst(post.publishedAt)} ·</AppText> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Clock size={14} color={theme.colors.inkSecondary} weight="regular" />
          <AppText style={{ fontFamily: theme.fonts.manropeMedium, color: theme.colors.inkSecondary,
            fontSize: 13, lineHeight: 19, fontVariant: ['tabular-nums'] }}>{post.readTimeMinutes} min read</AppText>
        </View>
      </View>
    </View>
  </Pressable>;
}
