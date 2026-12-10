import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { CheckCircle, EnvelopeSimple, Sparkle } from 'phosphor-react-native';
import Svg, { Path } from 'react-native-svg';
import { theme } from '../config/theme';
import { ApiError } from '../services/apiClient';
import { newsletterService } from '../services/newsletterService';
import { AppText } from './AppText';
import { useReducedMotion } from './StorefrontVisuals';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LeafSilhouette({ flip = false }: { flip?: boolean }) {
  return (
    <Svg
      width={120}
      height={160}
      viewBox="0 0 240 320"
      fill="none"
      style={flip ? { transform: [{ scaleX: -1 }, { rotate: '-12deg' }] } : { transform: [{ rotate: '12deg' }] }}
    >
      <Path d="M36 306C54 224 98 148 186 42" stroke={theme.colors.ink} strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M96 196C52 172 28 134 26 92C68 104 98 136 108 182" fill={theme.colors.ink} />
      <Path d="M126 154C168 144 206 116 226 78C184 82 148 104 126 140" fill={theme.colors.ink} />
      <Path d="M72 242C36 228 12 200 6 164C44 172 70 198 78 232" fill={theme.colors.ink} />
      <Path d="M154 110C132 76 130 40 144 8C172 34 180 72 164 106" fill={theme.colors.ink} />
    </Svg>
  );
}

export function NewsletterSection() {
  const reducedMotion = useReducedMotion();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const kickerAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const headlineAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const subtitleAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const formAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const confirmAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      kickerAnim.setValue(1);
      headlineAnim.setValue(1);
      subtitleAnim.setValue(1);
      formAnim.setValue(1);
      return;
    }

    const timing = (value: Animated.Value) =>
      Animated.timing(value, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });

    const entrance = Animated.stagger(90, [
      timing(kickerAnim),
      timing(headlineAnim),
      timing(subtitleAnim),
      timing(formAnim),
    ]);
    entrance.start();

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    floatLoop.start();

    return () => {
      entrance.stop();
      floatLoop.stop();
    };
  }, [floatAnim, formAnim, headlineAnim, kickerAnim, reducedMotion, subtitleAnim]);

  useEffect(() => {
    if (!confirmation) return;
    if (reducedMotion) {
      confirmAnim.setValue(1);
      return;
    }
    confirmAnim.setValue(0);
    Animated.timing(confirmAnim, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [confirmAnim, confirmation, reducedMotion]);

  async function handleSubmit() {
    if (submitting) return;
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setError('Please enter your email address.');
      return;
    }
    if (!EMAIL_PATTERN.test(normalized)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await newsletterService.subscribe(normalized);
      setConfirmation(
        response.message ||
          (response.alreadySubscribed ? "You're already on our list!" : "Welcome! You're on the list."),
      );
      setEmail('');
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldMsg = err.fields.email?.[0];
        setError(fieldMsg || err.message || 'Could not subscribe right now. Please try again.');
      } else {
        setError('Could not subscribe right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const revealStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
    ],
  });

  const floatTranslate = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -3],
  });

  return (
    <View
      style={{
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: theme.colors.mintSage,
        paddingVertical: 28,
        paddingHorizontal: 14,
      }}
    >
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
      >
        <View style={{ position: 'absolute', left: -12, bottom: -16, opacity: 0.09 }}>
          <LeafSilhouette />
        </View>
        <View style={{ position: 'absolute', right: -12, top: -16, opacity: 0.09 }}>
          <LeafSilhouette flip />
        </View>
      </View>

      <View
        style={{
          backgroundColor: theme.colors.background,
          borderRadius: theme.radii.lg,
          borderWidth: 1,
          borderColor: theme.colors.border,
          padding: 22,
          ...theme.shadows.card,
        }}
      >
        <Animated.View style={[revealStyle(kickerAnim), { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }]}>
          <Animated.View
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: theme.colors.sectionSage,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ translateY: reducedMotion ? 0 : floatTranslate }],
            }}
          >
            <EnvelopeSimple size={13} weight="bold" color={theme.colors.ink} />
          </Animated.View>
          <AppText
            variant="eyebrow"
            style={{ fontFamily: theme.fonts.manropeBold, fontSize: 11, lineHeight: 15, letterSpacing: 1.6, color: theme.colors.ink }}
          >
            THE STUDIO NOTE
          </AppText>
          <Sparkle size={13} weight="regular" color={theme.colors.ink} />
        </Animated.View>

        <Animated.View style={revealStyle(headlineAnim)}>
          <AppText
            variant="sectionHeading"
            style={{
              fontFamily: theme.fonts.cormorantBold,
              fontSize: 28,
              lineHeight: 33,
              color: theme.colors.ink,
            }}
          >
            First look at new arrivals &amp; quiet living stories
          </AppText>
        </Animated.View>

        <Animated.View style={revealStyle(subtitleAnim)}>
          <AppText
            variant="body"
            style={{
              fontFamily: theme.fonts.manropeRegular,
              fontSize: 14,
              lineHeight: 21,
              color: theme.colors.inkSecondary,
              marginTop: 8,
              marginBottom: 18,
            }}
          >
            Seasonal edits, studio notes, and private previews — delivered thoughtfully.
          </AppText>
        </Animated.View>

        <Animated.View style={revealStyle(formAnim)}>
          {confirmation ? (
            <Animated.View
              accessibilityRole="text"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                backgroundColor: theme.colors.mintSage,
                borderRadius: theme.radii.pill,
                borderWidth: 1,
                borderColor: theme.colors.borderStrong,
                paddingHorizontal: 18,
                paddingVertical: 14,
                opacity: confirmAnim,
                transform: [
                  {
                    scale: confirmAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.94, 1],
                    }),
                  },
                ],
              }}
            >
              <CheckCircle size={20} weight="fill" color={theme.colors.ink} />
              <AppText
                variant="cardTitle"
                style={{
                  flex: 1,
                  fontFamily: theme.fonts.manropeBold,
                  fontSize: 14,
                  lineHeight: 19,
                  color: theme.colors.charcoal,
                }}
              >
                {confirmation}
              </AppText>
            </Animated.View>
          ) : (
            <View style={{ gap: 12 }}>
              <TextInput
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  if (error) setError('');
                }}
                editable={!submitting}
                placeholder="Enter your email address"
                placeholderTextColor="rgba(92, 100, 94, 0.75)"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handleSubmit();
                }}
                accessibilityLabel="Email address"
                style={{
                  height: 48,
                  borderRadius: theme.radii.pill,
                  backgroundColor: theme.colors.white,
                  borderWidth: 1,
                  borderColor: error ? theme.colors.error : 'rgba(53, 75, 61, 0.25)',
                  paddingHorizontal: 20,
                  fontFamily: theme.fonts.manropeRegular,
                  fontSize: 14,
                  color: theme.colors.charcoal,
                }}
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Subscribe to newsletter"
                disabled={submitting}
                onPress={() => {
                  void handleSubmit();
                }}
                style={({ pressed }) => ({
                  height: 48,
                  borderRadius: theme.radii.pill,
                  backgroundColor: theme.colors.ink,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 8,
                  opacity: submitting ? 0.72 : pressed ? 0.88 : 1,
                })}
              >
                {submitting ? (
                  <>
                    <ActivityIndicator size="small" color={theme.colors.creamText} />
                    <AppText
                      variant="button"
                      style={{ fontFamily: theme.fonts.manropeBold, fontSize: 14, color: theme.colors.creamText }}
                    >
                      Subscribing…
                    </AppText>
                  </>
                ) : (
                  <AppText
                    variant="button"
                    style={{ fontFamily: theme.fonts.manropeBold, fontSize: 14, color: theme.colors.creamText }}
                  >
                    Subscribe →
                  </AppText>
                )}
              </Pressable>

              {error ? (
                <AppText
                  variant="body"
                  accessibilityLiveRegion="polite"
                  style={{
                    fontFamily: theme.fonts.manropeMedium,
                    fontSize: 13,
                    lineHeight: 18,
                    color: theme.colors.error,
                    paddingHorizontal: 10,
                  }}
                >
                  {error}
                </AppText>
              ) : null}
            </View>
          )}
        </Animated.View>
      </View>
    </View>
  );
}
