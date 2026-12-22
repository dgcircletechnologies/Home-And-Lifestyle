import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CalendarBlank, Clock } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { BlogPost } from '../types';
import { AppText } from './AppText';
import { StorefrontImage, useReducedMotion } from './StorefrontVisuals';
import { formatIst } from './orderDisplay';

export type BlogCardProps = { post: BlogPost; onPress: (post: BlogPost) => void };
function BlogTopicBadge({ topic }: { topic: string }) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(100);
  useEffect(() => {
    if (reducedMotion) { progress.stopAnimation(); progress.setValue(0); return; }
    const sheen = Animated.loop(Animated.timing(progress, { toValue: 1, duration: 1400,
      easing: Easing.inOut(Easing.ease), useNativeDriver: true }));
    sheen.start();
    return () => sheen.stop();
  }, [progress, reducedMotion]);
  const sheenX = progress.interpolate({ inputRange: [0, 1], outputRange: [-32, width + 32] });
  return <LinearGradient pointerEvents="none" colors={['#E5D6C4', '#D5BCA1', '#C6A989']}
    locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
    onLayout={event => { const next = event.nativeEvent.layout.width; if (next !== width) setWidth(next); }}
    style={{ position: 'absolute', top: 12, left: 12, maxWidth: '85%', overflow: 'hidden',
      borderRadius: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
      paddingHorizontal: 10, paddingVertical: 4, elevation: 4 }}>
    {!reducedMotion && <Animated.View style={{ position: 'absolute', top: -10, bottom: -10,
      width: 20, backgroundColor: 'rgba(255,255,255,0.22)',
      transform: [{ translateX: sheenX }, { rotate: '20deg' }] }} />}
    <AppText numberOfLines={1} style={{ fontFamily: theme.fonts.manropeBold, fontSize: 11,
      lineHeight: 14, color: '#25221F' }}>{topic}</AppText>
  </LinearGradient>;
}
export function BlogCard({ post, onPress }: BlogCardProps) {
  const topic = post.category || post.tags?.find(Boolean);
  const dateLabel = post.publishedAt ? formatIst(post.publishedAt) : '';
  const hasReadTime = post.readTimeMinutes > 0;
  return <Pressable accessibilityRole="link" accessibilityLabel={`Read ${post.title}`}
    onPress={() => onPress(post)} style={({ pressed }) => ({
      backgroundColor: theme.colors.surface,
      borderRadius: 16,
      overflow: 'hidden',
      opacity: pressed ? 0.94 : 1,
      ...theme.shadows.card,
    })}>
    <View style={{ position: 'relative', width: '100%', aspectRatio: 7 / 6, overflow: 'hidden', backgroundColor: theme.colors.softBeige }}>
      <StorefrontImage image={post.coverImageUrl ? { url: post.coverImageUrl, altText: post.title } : null}
        alt={post.title} style={{ width: '100%', height: '100%' }} />
      <LinearGradient pointerEvents="none" colors={['rgba(37,34,31,0)', 'rgba(37,34,31,0.20)']}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '25%' }} />
      {topic ? <BlogTopicBadge topic={topic} /> : null}
    </View>
    <View style={{ paddingHorizontal: 14, paddingTop: 14, paddingBottom: 16 }}>
      <AppText numberOfLines={2} style={{ fontFamily: theme.fonts.manropeSemiBold,
        fontSize: 15, lineHeight: 20, color: theme.colors.charcoal }}>{post.title}</AppText>
      {post.excerpt ? <AppText numberOfLines={2} style={{ marginTop: 8, fontFamily: theme.fonts.manropeRegular,
        fontSize: 13, lineHeight: 20, color: theme.colors.inkSecondary }}>{post.excerpt}</AppText> : null}
      {(dateLabel || hasReadTime) ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 14, borderTopWidth: 1, borderColor: theme.colors.softBeige, paddingTop: 10 }}>
        {dateLabel ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <CalendarBlank size={14} color={theme.colors.warmTaupe} weight="regular" />
          <AppText style={{ fontFamily: theme.fonts.manropeRegular, color: theme.colors.inkSecondary,
            fontSize: 12, lineHeight: 16 }}>{dateLabel}</AppText>
        </View> : null}
        {dateLabel && hasReadTime ? <AppText style={{ color: 'rgba(170, 160, 147, 0.6)', fontSize: 12 }}>|</AppText> : null}
        {hasReadTime ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Clock size={14} color={theme.colors.warmTaupe} weight="regular" />
          <AppText style={{ fontFamily: theme.fonts.manropeRegular, color: theme.colors.inkSecondary,
            fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums', 'lining-nums'] }}>{post.readTimeMinutes} {post.readTimeMinutes === 1 ? 'min' : 'mins'} read</AppText>
        </View> : null}
      </View> : null}
    </View>
  </Pressable>;
}
