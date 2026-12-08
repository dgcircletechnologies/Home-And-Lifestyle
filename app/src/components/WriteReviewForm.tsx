import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { ApiError } from '../services/apiClient';
import { catalogApi } from '../services/catalogApi';
import { useAuth } from '../state/AuthContext';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { StarRating } from './StarRating';

export type WriteReviewFormProps = { slug: string };
const inputStyle = { borderWidth: 1, borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.surface,
  borderRadius: theme.radii.md, color: theme.colors.ink, fontFamily: theme.fonts.manropeRegular,
  paddingHorizontal: 13, paddingVertical: 10, fontSize: 14 } as const;
export function WriteReviewForm({ slug }: WriteReviewFormProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { user, isRestoring } = useAuth();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const submit = async () => {
    setError('');
    if (!rating) { setError('Choose a star rating.'); return; }
    if (body.trim().length < 10) { setError('Write at least 10 characters about this piece.'); return; }
    setBusy(true);
    try {
      const result = await catalogApi.createProductReview(slug, { rating,
        ...(title.trim() ? { title: title.trim() } : {}), body: body.trim() });
      setFeedback(result.message || 'Thank you. Your review is pending approval.');
      setRating(0); setTitle(''); setBody('');
    } catch (cause) {
      setError(cause instanceof ApiError ? Object.values(cause.fields).flat().join(' ') || cause.message
        : cause instanceof Error ? cause.message : 'Your review could not be submitted.');
    } finally { setBusy(false); }
  };
  return <View style={{ marginTop: 28, paddingTop: 18, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
    <AppText variant="sectionHeading" style={{ fontSize: 27, lineHeight: 32, marginBottom: 9 }}>Write a review</AppText>
    {isRestoring ? <AppText variant="body">Checking your session…</AppText>
      : !user ? <AppButton variant="outline" onPress={() => navigation.navigate('Login',
        { returnTo: { screen: 'ProductDetail', params: { slug } } })}>Log in to write a review</AppButton>
        : user.role !== 'CUSTOMER' ? <AppText variant="body">Reviews are available to customer accounts.</AppText>
          : feedback ? <AppText variant="bodyMedium" style={{ color: theme.colors.price }}>{feedback}</AppText>
            : <View style={{ gap: 10 }}>
              <AppText variant="cardTitle">Your rating</AppText>
              <StarRating rating={rating} onChange={setRating} size={29} />
              <AppText variant="navLabel">Title (optional)</AppText>
              <TextInput accessibilityLabel="Review title" value={title} onChangeText={setTitle}
                maxLength={160} placeholder="A few words to sum it up" placeholderTextColor={theme.colors.inkMuted}
                style={inputStyle} />
              <AppText variant="navLabel">Your review</AppText>
              <TextInput accessibilityLabel="Your review" value={body} onChangeText={setBody}
                multiline maxLength={3000} placeholder="What did you think of this piece?"
                placeholderTextColor={theme.colors.inkMuted} style={[inputStyle, { minHeight: 118, textAlignVertical: 'top' }]} />
              {error ? <AppText variant="navLabel" style={{ color: theme.colors.error }}>{error}</AppText> : null}
              <AppButton loading={busy} onPress={() => { void submit(); }}>Submit review</AppButton>
              <AppText variant="navLabel" style={{ color: theme.colors.inkMuted }}>
                Reviews are checked before they appear in the store.
              </AppText>
            </View>}
  </View>;
}
