import React from 'react';
import { Pressable, View } from 'react-native';
import { CalendarBlank, Clock } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { BlogPost } from '../types';
import { AppText } from './AppText';
import { StorefrontImage } from './StorefrontVisuals';
import { formatIst } from './orderDisplay';

export type BlogCardProps = { post: BlogPost; onPress: (post: BlogPost) => void };
export function BlogCard({ post, onPress }: BlogCardProps) {
  const topic = post.category || post.tags?.find(Boolean);
  const dateLabel = post.publishedAt ? formatIst(post.publishedAt) : '';
  const hasReadTime = post.readTimeMinutes > 0;
  return <Pressable accessibilityRole="link" accessibilityLabel={`Read ${post.title}`}
    onPress={() => onPress(post)} style={({ pressed }) => ({
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: 'rgba(170, 160, 147, 0.20)',
      borderRadius: 16,
      overflow: 'hidden',
      opacity: pressed ? 0.94 : 1,
      ...theme.shadows.card,
    })}>
    <View style={{ position: 'relative', width: '100%', aspectRatio: 1.6, overflow: 'hidden', backgroundColor: theme.colors.softBeige }}>
      <StorefrontImage image={post.coverImageUrl ? { url: post.coverImageUrl, altText: post.title } : null}
        alt={post.title} style={{ width: '100%', height: '100%' }} />
      {topic ? <View style={{ position: 'absolute', top: 12, left: 12, backgroundColor: '#FFFFFF',
        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, maxWidth: '85%' }}>
        <AppText numberOfLines={1} style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 11, lineHeight: 14, color: theme.colors.charcoal }}>{topic}</AppText>
      </View> : null}
    </View>
    <View style={{ paddingHorizontal: 14, paddingTop: 14, paddingBottom: 16 }}>
      <AppText numberOfLines={2} style={{ fontFamily: theme.fonts.manropeSemiBold,
        fontSize: 15, lineHeight: 20, color: theme.colors.charcoal }}>{post.title}</AppText>
      {post.excerpt ? <AppText numberOfLines={2} style={{ marginTop: 8, fontFamily: theme.fonts.manropeRegular,
        fontSize: 13, lineHeight: 20, color: theme.colors.inkSecondary }}>{post.excerpt}</AppText> : null}
      {(dateLabel || hasReadTime) ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 14 }}>
        {dateLabel ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <CalendarBlank size={14} color={theme.colors.warmTaupe} weight="regular" />
          <AppText style={{ fontFamily: theme.fonts.manropeRegular, color: theme.colors.inkSecondary,
            fontSize: 12, lineHeight: 16 }}>{dateLabel}</AppText>
        </View> : null}
        {dateLabel && hasReadTime ? <AppText style={{ color: 'rgba(170, 160, 147, 0.6)', fontSize: 12 }}>|</AppText> : null}
        {hasReadTime ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Clock size={14} color={theme.colors.warmTaupe} weight="regular" />
          <AppText style={{ fontFamily: theme.fonts.manropeRegular, color: theme.colors.inkSecondary,
            fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] }}>{post.readTimeMinutes} {post.readTimeMinutes === 1 ? 'min' : 'mins'} read</AppText>
        </View> : null}
      </View> : null}
    </View>
  </Pressable>;
}
