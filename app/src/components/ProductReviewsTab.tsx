import React from 'react';
import { Image, View } from 'react-native';
import { theme } from '../config/theme';
import type { StoreReviews } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';
import { StarRating } from './StarRating';
import { WriteReviewForm } from './WriteReviewForm';

export type ProductReviewsTabProps = { slug: string; reviews: StoreReviews | null; loading: boolean;
  loadingMore: boolean; error: string | null; onRetry: () => void; onLoadMore: () => void };
const date = (value: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric',
  timeZone: 'Asia/Kolkata' }).format(new Date(value));
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'H';
export function ProductReviewsTab({ slug, reviews, loading, loadingMore, error, onRetry, onLoadMore }: ProductReviewsTabProps) {
  const count = reviews?.summary.reviewCount ?? 0;
  return <View style={{ paddingTop: 20, paddingBottom: 32 }}>
    <AppText variant="eyebrow">WORDS FROM THE COMMUNITY</AppText>
    <AppText variant="sectionHeading" style={{ fontSize: 29, lineHeight: 34, marginTop: 3 }}>Customer reviews</AppText>
    {reviews ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
      <AppText variant="sectionHeading" style={{ fontSize: 29, lineHeight: 33 }}>
        {count ? reviews.summary.averageRating?.toFixed(1) ?? '—' : '—'}
      </AppText>
      <StarRating rating={reviews.summary.averageRating ?? 0} size={17} />
      <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontVariant: ['tabular-nums', 'lining-nums'] }}>
        {count} {count === 1 ? 'review' : 'reviews'}
      </AppText>
    </View> : null}
    {loading && !reviews ? <LoadingState label="Loading reviews…" />
      : error && !reviews ? <ErrorState title="Unable to load reviews" message={error} onRetry={onRetry} />
        : count === 0 ? <EmptyState title="No reviews yet."
          message="Be the first to review this piece." />
          : <View style={{ marginTop: 14, gap: 14 }}>
            {reviews?.items.map(review => <View key={review.id} style={{ flexDirection: 'row', gap: 11,
              padding: 13, backgroundColor: theme.colors.surface, borderRadius: theme.radii.md,
              borderWidth: 1, borderColor: theme.colors.border }}>
              {review.avatarUrl ? <Image source={{ uri: review.avatarUrl }} accessibilityLabel=""
                style={{ width: 38, height: 38, borderRadius: theme.radii.pill }} />
                : <View style={{ width: 38, height: 38, borderRadius: theme.radii.pill,
                  alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surfaceMuted }}>
                  <AppText variant="navLabel" style={{ color: theme.colors.accent,
                    fontFamily: theme.fonts.manropeSemiBold }}>{initials(review.reviewerName)}</AppText>
                </View>}
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                  <AppText variant="cardTitle" style={{ fontSize: 13 }}>{review.reviewerName}</AppText>
                  {review.verifiedPurchase ? <AppText variant="navLabel" style={{ fontSize: 10,
                    color: theme.colors.price }}>Verified purchase</AppText> : null}
                </View>
                <AppText variant="navLabel" style={{ fontSize: 11, color: theme.colors.inkMuted }}>{date(review.createdAt)}</AppText>
                <StarRating rating={review.rating} size={15} />
                {review.title ? <AppText variant="cardTitle" style={{ fontSize: 14 }}>{review.title}</AppText> : null}
                <AppText variant="body" style={{ fontSize: 13, lineHeight: 20 }}>{review.body}</AppText>
                {review.storeReply ? <View style={{ marginTop: 9, padding: 10,
                  backgroundColor: theme.colors.backgroundAlt, borderRadius: theme.radii.sm }}>
                  <AppText variant="cardTitle" style={{ fontSize: 12 }}>From the store</AppText>
                  <AppText variant="body" style={{ fontSize: 12, lineHeight: 18 }}>{review.storeReply.body}</AppText>
                </View> : null}
              </View>
            </View>)}
            {error ? <AppText variant="navLabel" style={{ color: theme.colors.error }}>{error}</AppText> : null}
            {reviews && reviews.items.length < count ? <AppButton variant="outline" loading={loadingMore}
              onPress={onLoadMore}>Show more reviews</AppButton> : null}
          </View>}
    <WriteReviewForm slug={slug} />
  </View>;
}
