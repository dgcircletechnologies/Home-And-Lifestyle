import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { BlogList, BlogPost } from '../types';
import { blogApi } from '../services/blogApi';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppText } from '../components/AppText';
import { BlogCard } from '../components/BlogCard';
import { BlogTopicFilter } from '../components/BlogTopicFilter';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { AppButton } from '../components/AppButton';
import { AppFooter } from '../components/AppFooter';
import { useTabBarClearance } from '../components/TabBar';

export function BlogListScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const [topic, setTopic] = useState('');
  const [data, setData] = useState<BlogList | null>(null);
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(0);
  const load = useCallback(async (page = 1, refresh = false) => {
    const current = ++request.current;
    if (page === 1) { if (refresh) setRefreshing(true); else setLoading(true); } else setMore(true);
    setError('');
    try {
      const result = await blogApi.getBlogs({ page, pageSize: 9, category: topic || undefined });
      if (current !== request.current) return;
      setData(previous => page === 1 ? result : { ...result, items: [...(previous?.items ?? []), ...result.items] });
      if (result.categories.length) setTopics(result.categories);
    } catch (cause) {
      if (current === request.current) setError(cause instanceof Error ? cause.message : 'Could not load stories.');
    } finally { if (current === request.current) { setLoading(false); setMore(false); setRefreshing(false); } }
  }, [topic]);
  useEffect(() => { void load(); return () => { request.current += 1; }; }, [load]);
  const open = (post: BlogPost) => navigation.navigate('BlogDetail', { slug: post.slug });
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <AmbientBackdrop />
    <BreadcrumbHeader title="The Journal" items={[{ label: 'Blog' }]} />
    <FlatList data={data?.items ?? []} keyExtractor={item => item.id} contentContainerStyle={{ flexGrow: 1, paddingBottom: tabBarClearance }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(1, true)} tintColor={theme.colors.accent} />}
      ListHeaderComponent={<View style={{ alignItems: 'flex-start', gap: 8, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 }}>
        <View style={{ gap: 11 }}>
        <AppText variant="pageHeading" style={{ fontFamily: theme.fonts.cormorantSemiBold, fontSize: 38,
          lineHeight: 46, color: theme.colors.ink }}>The <AppText style={{ fontFamily: theme.fonts.cormorantSemiBoldItalic,
          fontSize: 38, lineHeight: 46, color: theme.colors.ink }}>Journal</AppText></AppText>
        <AppText variant="body" style={{ fontFamily: theme.fonts.manropeRegular,
          color: theme.colors.inkSecondary }}>Notes on warm interiors, everyday rituals, and caring for crafted pieces.</AppText>
        </View>
        <BlogTopicFilter topics={topics} selected={topic} onSelect={setTopic} />
      </View>}
      renderItem={({ item }) => <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}><BlogCard post={item} onPress={open} /></View>}
      ListEmptyComponent={<View style={{ paddingHorizontal: 16 }}>{loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} />
        : <EmptyState title="No stories yet" message="More stories are on their way." />}</View>}
      ListFooterComponent={<View style={{ marginTop: 20 }}>
        {data && data.page < data.totalPages ? <AppButton loading={more} onPress={() => void load(data.page + 1)} style={{ alignSelf: 'center', marginBottom: 24 }}>Load More</AppButton> : null}
        <AppFooter />
      </View>} />
  </View>;
}
