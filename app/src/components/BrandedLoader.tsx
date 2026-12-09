import React, { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { theme } from '../config/theme';
import { usePublicSettings } from '../hooks/usePublicSettings';
import { FontAvailabilityContext } from './AppText';
import { useReducedMotion } from './StorefrontVisuals';

const QUOTES = [
  'Thoughtfully curated pieces for everyday living.',
  'Warm textures, quiet light, and timeless craft.',
  'Designing spaces that feel unmistakably yours.',
] as const;

function BotanicalMark({ size = 36, color = theme.colors.ink }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 320" preserveAspectRatio="xMidYMid meet" fill="none">
      <Path
        d="M36 306C54 224 98 148 186 42"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <Path d="M96 196C52 172 28 134 26 92C68 104 98 136 108 182" fill={color} />
      <Path d="M126 154C168 144 206 116 226 78C184 82 148 104 126 140" fill={color} />
      <Path d="M72 242C36 228 12 200 6 164C44 172 70 198 78 232" fill={color} />
      <Path d="M154 110C132 76 130 40 144 8C172 34 180 72 164 106" fill={color} />
    </Svg>
  );
}

export function BrandedLoader({ visible }: { visible: boolean }) {
  const { settings } = usePublicSettings();
  const fontsAvailable = useContext(FontAvailabilityContext);
  const reducedMotion = useReducedMotion();
  const [dismissed, setDismissed] = useState(!visible);
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Container exit transition
  const containerOpacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const containerScale = useRef(new Animated.Value(1)).current;

  // Drifting pastel blobs
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;
  const blob3 = useRef(new Animated.Value(0)).current;

  // Dual counter-rotating rings & logo pulse
  const pulse = useRef(new Animated.Value(0)).current;
  const spinCw = useRef(new Animated.Value(0)).current;
  const spinCcw = useRef(new Animated.Value(0)).current;

  // Staggered editorial text & quote crossfade
  const titleY = useRef(new Animated.Value(reducedMotion ? 0 : 18)).current;
  const titleOpacity = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const quoteWrapOpacity = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const quoteFade = useRef(new Animated.Value(1)).current;

  // Shimmering pill progress bar
  const shimmerX = useRef(new Animated.Value(-56)).current;

  // Exit fade + subtle scale (380ms ease-out)
  useEffect(() => {
    if (visible || dismissed) return;
    if (reducedMotion) {
      containerOpacity.setValue(0);
      setDismissed(true);
      return;
    }
    const exitAnim = Animated.parallel([
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(containerScale, {
        toValue: 1.02,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    exitAnim.start(({ finished }) => {
      if (finished) setDismissed(true);
    });
    return () => exitAnim.stop();
  }, [containerOpacity, containerScale, dismissed, reducedMotion, visible]);

  // Entrance text rise & rotating quotes every 2.6s
  useEffect(() => {
    if (dismissed) return;
    if (reducedMotion) {
      titleY.setValue(0);
      titleOpacity.setValue(1);
      quoteWrapOpacity.setValue(1);
      return;
    }
    const ease = Easing.bezier(0.16, 1, 0.3, 1);
    const intro = Animated.parallel([
      Animated.timing(titleOpacity, { toValue: 1, duration: 550, delay: 60, easing: ease, useNativeDriver: true }),
      Animated.timing(titleY, { toValue: 0, duration: 550, delay: 60, easing: ease, useNativeDriver: true }),
      Animated.timing(quoteWrapOpacity, { toValue: 1, duration: 500, delay: 220, easing: ease, useNativeDriver: true }),
    ]);
    intro.start();
    return () => intro.stop();
  }, [dismissed, quoteWrapOpacity, reducedMotion, titleOpacity, titleY]);

  useEffect(() => {
    if (!visible) return;
    const timer = setInterval(() => {
      if (reducedMotion) {
        setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
        return;
      }
      Animated.timing(quoteFade, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }).start(() => {
        setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
        Animated.timing(quoteFade, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }).start();
      });
    }, 2600);
    return () => clearInterval(timer);
  }, [quoteFade, reducedMotion, visible]);

  // Ambient blobs, counter-rotating rings, logo pulse, and shimmer loop
  useEffect(() => {
    if (dismissed || reducedMotion) return;

    const blob1Loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blob1, { toValue: 1, duration: 3500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(blob1, { toValue: 0, duration: 3500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    const blob2Loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blob2, { toValue: 1, duration: 4250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(blob2, { toValue: 0, duration: 4250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    const blob3Loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blob3, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(blob3, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );

    const spinCwLoop = Animated.loop(
      Animated.timing(spinCw, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }),
    );
    const spinCcwLoop = Animated.loop(
      Animated.timing(spinCcw, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true }),
    );

    const shimmerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerX, {
          toValue: 140,
          duration: 1500,
          easing: Easing.bezier(0.4, 0, 0.2, 1),
          useNativeDriver: true,
        }),
        Animated.timing(shimmerX, { toValue: -56, duration: 0, useNativeDriver: true }),
      ]),
    );

    blob1Loop.start();
    blob2Loop.start();
    blob3Loop.start();
    pulseLoop.start();
    spinCwLoop.start();
    spinCcwLoop.start();
    shimmerLoop.start();

    return () => {
      blob1Loop.stop();
      blob2Loop.stop();
      blob3Loop.stop();
      pulseLoop.stop();
      spinCwLoop.stop();
      spinCcwLoop.stop();
      shimmerLoop.stop();
    };
  }, [blob1, blob2, blob3, dismissed, pulse, reducedMotion, shimmerX, spinCcw, spinCw]);

  if (!visible && dismissed) return null;

  const brand = settings?.storeName?.trim() || 'Home & Lifestyle';
  const fallbackSerif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
  const headingFont = fontsAvailable ? theme.fonts.cormorantRegular : fallbackSerif;
  const italicFont = fontsAvailable ? theme.fonts.cormorantItalic : fallbackSerif;

  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  const cwRotate = spinCw.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const ccwRotate = spinCcw.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });

  const b1X = blob1.interpolate({ inputRange: [0, 1], outputRange: [0, 22] });
  const b1Y = blob1.interpolate({ inputRange: [0, 1], outputRange: [0, 16] });
  const b1Scale = blob1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  const b2X = blob2.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
  const b2Y = blob2.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  const b2Scale = blob2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });

  const b3Scale = blob3.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.09] });
  const b3Opacity = blob3.interpolate({ inputRange: [0, 1], outputRange: [0.28, 0.42] });

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityRole="progressbar"
      accessibilityLabel={`Loading ${brand}`}
      style={[
        StyleSheet.absoluteFill,
        {
          zIndex: 9999,
          elevation: 9999,
          backgroundColor: theme.colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 24,
          opacity: containerOpacity,
          transform: [{ scale: containerScale }],
          overflow: 'hidden',
        },
      ]}
    >
      {/* Layered drifting pastel blobs */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -70,
          left: -70,
          width: 280,
          height: 280,
          borderRadius: 140,
          backgroundColor: theme.colors.backgroundAlt,
          opacity: 0.55,
          transform: [{ translateX: b1X }, { translateY: b1Y }, { scale: b1Scale }],
        }}
      />
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: -80,
          right: -60,
          width: 290,
          height: 290,
          borderRadius: 145,
          backgroundColor: theme.colors.mintSage,
          opacity: 0.55,
          transform: [{ translateX: b2X }, { translateY: b2Y }, { scale: b2Scale }],
        }}
      />
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: '36%',
          right: -30,
          width: 210,
          height: 210,
          borderRadius: 105,
          backgroundColor: theme.colors.butterYellow,
          opacity: b3Opacity,
          transform: [{ scale: b3Scale }],
        }}
      />

      {/* Corner botanical leaf accents */}
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 390 850" preserveAspectRatio="xMidYMid slice">
          <Path
            d="M-12 220 C34 178 55 127 46 66 M25 187 C4 165 -4 147 -3 126 M35 162 C58 151 69 132 74 108"
            stroke={theme.colors.ink}
            strokeWidth="1.6"
            opacity={0.08}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M-3 127 C14 117 25 122 29 135 C13 141 4 137 -3 127 Z M74 108 C60 107 49 116 49 131 C63 129 72 121 74 108 Z"
            fill={theme.colors.ink}
            opacity={0.08}
          />
          <Path
            d="M405 600 C358 626 338 670 342 725 M379 616 C380 638 374 652 357 666 M345 700 C367 692 380 699 389 713"
            stroke={theme.colors.ink}
            strokeWidth="1.5"
            opacity={0.08}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M357 666 C364 649 379 642 391 648 C387 662 375 671 357 666 Z M389 713 C372 716 359 711 354 698 C368 694 381 700 389 713 Z"
            fill={theme.colors.ink}
            opacity={0.08}
          />
        </Svg>
      </View>

      <View style={{ alignItems: 'center' }}>
        {/* True 1:1 Circular Halo-framed logo + counter-rotating dual rings */}
        <View style={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View
            style={[
              {
                position: 'absolute',
                width: 112,
                height: 112,
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ rotate: reducedMotion ? '0deg' : cwRotate }],
              },
            ]}
          >
            <Svg width={112} height={112} viewBox="0 0 112 112">
              <Circle
                cx="56"
                cy="56"
                r="52"
                fill="none"
                stroke={theme.colors.ink}
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeDasharray="82 246"
              />
            </Svg>
          </Animated.View>

          <Animated.View
            style={[
              {
                position: 'absolute',
                width: 96,
                height: 96,
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ rotate: reducedMotion ? '0deg' : ccwRotate }],
              },
            ]}
          >
            <Svg width={96} height={96} viewBox="0 0 96 96">
              <Circle
                cx="48"
                cy="48"
                r="44"
                fill="none"
                stroke={theme.colors.surfaceMuted}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray="46 34 22 174"
              />
            </Svg>
          </Animated.View>

          <Animated.View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              borderWidth: 1,
              borderColor: 'rgba(233, 191, 168, 0.5)',
              backgroundColor: 'rgba(244, 220, 197, 0.6)',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pulseOpacity,
              transform: [{ scale: pulseScale }],
            }}
          >
            <View style={{ width: 38, height: 38, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' }}>
              <BotanicalMark size={38} color={theme.colors.ink} />
            </View>
          </Animated.View>
        </View>

        {/* Masked upward rise brand name */}
        <View style={{ marginTop: 22, overflow: 'hidden' }}>
          <Animated.View style={{ opacity: titleOpacity, transform: [{ translateY: titleY }] }}>
            <Text
              style={{
                fontFamily: headingFont,
                fontSize: 32,
                lineHeight: 38,
                letterSpacing: 0.6,
                color: theme.colors.ink,
                textAlign: 'center',
              }}
            >
              {brand}
            </Text>
          </Animated.View>
        </View>

        {/* Staggered & crossfading editorial quote */}
        <Animated.View
          style={{
            marginTop: 10,
            maxWidth: 300,
            minHeight: 46,
            justifyContent: 'center',
            opacity: Animated.multiply(quoteWrapOpacity, quoteFade),
          }}
        >
          <Text
            style={{
              fontFamily: italicFont,
              fontStyle: fontsAvailable ? 'normal' : 'italic',
              fontSize: 16,
              lineHeight: 23,
              color: 'rgba(53, 75, 61, 0.80)',
              textAlign: 'center',
            }}
          >
            {QUOTES[quoteIndex]}
          </Text>
        </Animated.View>

        {/* Shimmering Mint & Forest-Green pill progress bar */}
        <View
          style={{
            marginTop: 22,
            width: 140,
            height: 4,
            borderRadius: 999,
            backgroundColor: theme.colors.mintSage,
            overflow: 'hidden',
          }}
        >
          <Animated.View
            style={{
              width: 56,
              height: 4,
              borderRadius: 999,
              backgroundColor: theme.colors.ink,
              flexDirection: 'row',
              overflow: 'hidden',
              transform: [{ translateX: reducedMotion ? 42 : shimmerX }],
            }}
          >
            <View style={{ flex: 2, backgroundColor: theme.colors.ink }} />
            <View style={{ flex: 1, backgroundColor: theme.colors.butterYellow, opacity: 0.85 }} />
          </Animated.View>
        </View>
      </View>
    </Animated.View>
  );
}
