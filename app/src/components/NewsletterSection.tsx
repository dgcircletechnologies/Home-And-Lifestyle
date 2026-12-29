import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { CheckCircle } from 'phosphor-react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { theme } from '../config/theme';
import { ApiError } from '../services/apiClient';
import { newsletterService } from '../services/newsletterService';
import { AppText } from './AppText';
import { EditorialSectionHeading, homeSectionVerticalPadding } from './HomeSectionLayout';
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
      <Path d="M36 306C54 224 98 148 186 42" stroke={theme.colors.warmTaupe} strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M96 196C52 172 28 134 26 92C68 104 98 136 108 182" fill={theme.colors.warmTaupe} />
      <Path d="M126 154C168 144 206 116 226 78C184 82 148 104 126 140" fill={theme.colors.warmTaupe} />
      <Path d="M72 242C36 228 12 200 6 164C44 172 70 198 78 232" fill={theme.colors.warmTaupe} />
      <Path d="M154 110C132 76 130 40 144 8C172 34 180 72 164 106" fill={theme.colors.warmTaupe} />
    </Svg>
  );
}

const ARCH_PATHS = [
  { d: 'M180 53C124 47 65 65 16 112M180 53C236 47 295 65 344 112', stroke: 'rgba(255,255,255,0.45)', strokeWidth: 1.4, delay: 0 },
  { d: 'M180 42C103 34 43 51 -18 95M180 42C257 34 317 51 378 95', stroke: 'rgba(244,239,230,0.45)', strokeWidth: 1.2, delay: 550 },
  { d: 'M180 31C86 18 24 31 -35 69M180 31C274 18 336 31 395 69', stroke: 'rgba(255,255,255,0.45)', strokeWidth: 1, delay: 1100 },
];

function NewsletterEnvelopeHero({ reducedMotion }: { reducedMotion: boolean }) {
  const archProgress = useRef(ARCH_PATHS.map(() => new Animated.Value(0))).current;
  const dotProgress = useRef([new Animated.Value(0), new Animated.Value(0)]).current;
  const envProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      archProgress.forEach((v) => v.setValue(0.5));
      dotProgress.forEach((v) => v.setValue(0.5));
      envProgress.setValue(0);
      return;
    }

    const anims: Animated.CompositeAnimation[] = [];

    ARCH_PATHS.forEach((arch, idx) => {
      const val = archProgress[idx];
      val.setValue(0);
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(val, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(val, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      );
      const timer = setTimeout(() => loop.start(), arch.delay);
      anims.push({ start: () => undefined, stop: () => { clearTimeout(timer); loop.stop(); }, reset: () => undefined } as Animated.CompositeAnimation);
    });

    dotProgress.forEach((val, idx) => {
      val.setValue(0);
      const half = idx === 0 ? 1700 : 1900;
      const delay = idx === 0 ? 200 : 1400;
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(val, { toValue: 1, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(val, { toValue: 0, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      );
      const timer = setTimeout(() => loop.start(), delay);
      anims.push({ start: () => undefined, stop: () => { clearTimeout(timer); loop.stop(); }, reset: () => undefined } as Animated.CompositeAnimation);
    });

    envProgress.setValue(0);
    const envLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(envProgress, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(envProgress, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    envLoop.start();
    anims.push(envLoop);

    return () => anims.forEach((a) => a.stop());
  }, [archProgress, dotProgress, envProgress, reducedMotion]);

  const envY = envProgress.interpolate({ inputRange: [0, 1], outputRange: [0, -3] });

  return (
    <View
      style={{ width: '100%', height: 225, overflow: 'hidden', position: 'relative' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height={225} viewBox="0 0 360 225" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="newsletterGlow" gradientUnits="userSpaceOnUse" cx="180" cy="0" r="290">
            <Stop offset="0" stopColor="#8B5E3C" />
            <Stop offset="0.38" stopColor="#C8A986" />
            <Stop offset="0.65" stopColor="#E5D6C4" />
            <Stop offset="1" stopColor="#FFFFFF" />
          </RadialGradient>
        </Defs>
        <Rect width="360" height="225" fill="url(#newsletterGlow)" />
      </Svg>

      {ARCH_PATHS.map((arch, idx) => {
        const opacity = archProgress[idx].interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.9] });
        const translateY = archProgress[idx].interpolate({ inputRange: [0, 1], outputRange: [0, -3] });
        const scaleY = archProgress[idx].interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] });
        return (
          <Animated.View
            key={idx}
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity, transform: [{ translateY }, { scaleY }] }]}
          >
            <Svg width="100%" height={225} viewBox="0 0 360 225">
              <Path d={arch.d} stroke={arch.stroke} strokeWidth={arch.strokeWidth} fill="none" />
            </Svg>
          </Animated.View>
        );
      })}

      {[45, 315].map((cx, idx) => {
        const opacity = dotProgress[idx].interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
        const translateY = dotProgress[idx].interpolate({ inputRange: [0, 1], outputRange: [0, -4] });
        return (
          <Animated.View
            key={cx}
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity, transform: [{ translateY }] }]}
          >
            <Svg width="100%" height={225} viewBox="0 0 360 225">
              <Circle cx={cx} cy="83" r="2" fill="rgba(255,255,255,0.85)" />
            </Svg>
          </Animated.View>
        );
      })}

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ translateY: envY }] }]}>
        <Svg width="100%" height={225} viewBox="0 0 360 225">
          <Path d="M95 112L180 53L265 112V185H95V112Z" fill="#FFFFFF" stroke="#E5D6C4" strokeWidth="1.5" />
          <Rect x="119" y="88" width="112" height="95" rx="5" fill="#E5D6C4" rotation="-6" origin="119,88" />
          <Rect x="130" y="78" width="112" height="100" rx="5" fill="#F4EFE6" rotation="5" origin="130,78" />
          <Rect x="122" y="83" width="116" height="101" rx="5" fill="#F4EFE6" stroke="#E5D6C4" />
          <Circle cx="145" cy="107" r="7" fill="#D5BCA1" opacity="0.7" />
          <Path d="M161 107H215M138 129H221M138 142H209M138 155H216" stroke="#AAA093" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
          <Path d="M95 113L180 166L265 113V186C265 190 262 193 258 193H102C98 193 95 190 95 186V113Z" fill="rgba(37,34,31,0.08)" />
          <Path d="M95 112L180 165L265 112V185C265 189 262 192 258 192H102C98 192 95 189 95 185V112Z" fill="#FFFFFF" stroke="#E5D6C4" strokeWidth="1.5" />
          <Path d="M95 187L180 136L265 187" fill="#FFFFFF" stroke="#E5D6C4" strokeWidth="1.5" strokeLinejoin="round" />
        </Svg>
      </Animated.View>

      <Svg width="100%" height={225} viewBox="0 0 360 225" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id="newsletterFade" x1="0" y1="135" x2="0" y2="225" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
            <Stop offset="0.65" stopColor="#FFFFFF" stopOpacity="0.85" />
            <Stop offset="1" stopColor="#FFFFFF" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="135" width="360" height="90" fill="url(#newsletterFade)" />
      </Svg>
    </View>
  );
}

export function NewsletterSection() {
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const headlineAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const subtitleAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const formAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const confirmAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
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
      timing(headlineAnim),
      timing(subtitleAnim),
      timing(formAnim),
    ]);
    entrance.start();

    return () => {
      entrance.stop();
    };
  }, [formAnim, headlineAnim, reducedMotion, subtitleAnim]);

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

  return (
    <View
      style={{
        position: 'relative',
        backgroundColor: theme.colors.mintSage,
        paddingVertical: homeSectionVerticalPadding(width),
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
          width: '100%',
          maxWidth: 360,
          alignSelf: 'center',
          backgroundColor: theme.colors.white,
          borderRadius: 24,
          shadowColor: theme.colors.charcoal,
          shadowOpacity: 0.1,
          shadowRadius: 38,
          shadowOffset: { width: 0, height: 14 },
          elevation: 5,
        }}
      >
        <View style={{ overflow: 'hidden', borderRadius: 24, borderWidth: 1,
          borderColor: 'rgba(170, 160, 147, 0.2)', backgroundColor: theme.colors.white }}>
        <NewsletterEnvelopeHero reducedMotion={reducedMotion} />
        <View style={{ position: 'relative', marginTop: -40, paddingHorizontal: 24, paddingBottom: 28, alignItems: 'center' }}>
        <Animated.View style={revealStyle(headlineAnim)}>
          <EditorialSectionHeading lead="The Studio" emphasis="Note"
            style={{ fontSize: 30, lineHeight: 35, color: theme.colors.charcoal, textAlign: 'center' }} />
        </Animated.View>

        <Animated.View style={revealStyle(subtitleAnim)}>
          <AppText
            variant="body"
            style={{
              fontFamily: theme.fonts.manropeRegular,
              fontSize: 14,
              lineHeight: 21,
              color: theme.colors.softGrey,
              textAlign: 'center',
              marginTop: 8,
              maxWidth: 260,
            }}
          >
            Get new arrivals and styling ideas in your inbox.
          </AppText>
        </Animated.View>

        <Animated.View style={[revealStyle(formAnim), { width: '100%', marginTop: 20 }]}>
          {confirmation ? (
            <Animated.View
              accessibilityRole="text"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                backgroundColor: theme.colors.softBeige,
                borderRadius: 12,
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
                placeholder="Your email"
                placeholderTextColor={theme.colors.softGrey}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handleSubmit();
                }}
                accessibilityLabel="Email address"
                style={{
                  width: '100%',
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: theme.colors.white,
                  borderWidth: 1,
                  borderColor: error ? theme.colors.error : 'rgba(170, 160, 147, 0.5)',
                  paddingHorizontal: 16,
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
                  width: '100%',
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: pressed ? theme.colors.caramelPressed : theme.colors.caramelBrown,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 8,
                  paddingHorizontal: 28,
                  opacity: submitting ? 0.72 : pressed ? 0.88 : 1,
                  shadowColor: theme.colors.caramelBrown,
                  shadowOpacity: 0.28,
                  shadowRadius: 20,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 3,
                })}
              >
                {submitting ? (
                  <>
                  <ActivityIndicator size="small" color={theme.colors.white} />
                    <AppText
                      variant="button"
                      style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 14, color: theme.colors.white }}
                    >
                      Subscribing…
                    </AppText>
                  </>
                ) : (
                  <AppText
                    variant="button"
                    style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 14, color: theme.colors.white }}
                  >
                    Subscribe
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
        <AppText variant="body" style={{ marginTop: 14, color: theme.colors.softGrey, opacity: 0.85,
          fontSize: 11, lineHeight: 15, textAlign: 'center' }}>No spam. Unsubscribe anytime.</AppText>
        </View>
        </View>
      </View>
    </View>
  );
}
