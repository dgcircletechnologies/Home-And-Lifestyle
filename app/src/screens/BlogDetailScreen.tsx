import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { BlogDetailResponse, BlogPost } from '../types';
import { blogApi } from '../services/blogApi';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppFooter } from '../components/AppFooter';
import { AppText } from '../components/AppText';
import { BlogCard } from '../components/BlogCard';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { MarkdownContent } from '../components/MarkdownContent';
import { StorefrontImage } from '../components/StorefrontVisuals';
import { formatIst } from '../components/orderDisplay';
import { useTabBarClearance } from '../components/TabBar';

export function BlogDetailScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { params } = useRoute<RouteProp<StoreStackParams, 'BlogDetail'>>();
  const [data, setData] = useState<BlogDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(0);
  const load = useCallback(async (refresh = false) => {
    const current = ++request.current;
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try { const result = await blogApi.getBlogBySlug(params.slug); if (request.current === current) setData(result); }
    catch (cause) { if (request.current === current) setError(cause instanceof Error ? cause.message : 'Could not load this story.'); }
    finally { if (request.current === current) { setLoading(false); setRefreshing(false); } }
  }, [params.slug]);
  useEffect(() => { void load(); return () => { request.current += 1; }; }, [load]);
  const post = data?.post;
  const open = (related: BlogPost) => navigation.navigate('BlogDetail', { slug: related.slug });
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <AmbientBackdrop />
    <BreadcrumbHeader title={post?.title ?? 'The Journal'} items={[{ label: 'Blog', onPress: () => navigation.navigate('BlogList') }, { label: post?.title ?? 'Story' }]} />
    {loading && !post ? <LoadingState /> : error && !post ? <ErrorState message={error} onRetry={() => void load()} /> : post ?
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={theme.colors.accent} />}
        contentContainerStyle={{ alignItems: 'stretch', paddingBottom: tabBarClearance }}>
        <View style={{ padding: 16, paddingBottom: 28, alignItems: 'flex-start' }}>
        {post.category ? <LinearGradient colors={['#E5D6C4', '#D5BCA1', '#C6A989']} locations={[0, 0.55, 1]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
            paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 }}>
          <AppText style={{ fontFamily: theme.fonts.manropeBold, fontSize: 11, lineHeight: 14,
            color: '#B91C1C', textTransform: 'uppercase', letterSpacing: 0.5 }}>{post.category}</AppText>
        </LinearGradient> : null}
        <AppText variant="pageHeading" style={{ marginBottom: 10 }}>{post.title}</AppText>
        <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontVariant: ['tabular-nums', 'lining-nums'], marginBottom: 17 }}>
          {post.authorName} · {post.publishedAt ? formatIst(post.publishedAt) : 'Recently published'} · {post.readTimeMinutes} min read
        </AppText>
        {post.coverImageUrl ? <StorefrontImage image={{ url: post.coverImageUrl, altText: post.title }} alt={post.title}
          style={{ width: '100%', aspectRatio: 1.6, borderRadius: theme.radii.xl, marginBottom: 22 }} /> : null}
        <MarkdownContent content={post.content} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
          <AppButton onPress={() => navigation.navigate('Main', { screen: 'Shop' })}>Shop All →</AppButton>
          <AppButton variant="outline" onPress={() => navigation.navigate('BlogList')}>← Back to Blog</AppButton>
        </View>
        {data.related.length ? <View style={{ width: '100%', marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: theme.colors.border, gap: 14 }}>
          <AppText variant="sectionHeading">More to Read</AppText>
          {data.related.map(related => <BlogCard key={related.id} post={related} onPress={open} />)}
        </View> : null}
        </View>
        <AppFooter />
      </ScrollView> : <ErrorState message={error || 'Story unavailable.'} onRetry={() => void load()} />}
  </View>;
}
