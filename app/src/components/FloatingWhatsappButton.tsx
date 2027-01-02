import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Linking,
  PanResponder,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { usePublicSettings } from '../hooks/usePublicSettings';
import { getSocialLinks } from '../services/socialLinksService';
import { TAB_BAR_PILL_HEIGHT } from './TabBar';

const BTN_SIZE = 48;
const EDGE_PAD = 16;
const DRAG_THRESHOLD_PX = 6;

function parseValidWhatsappUrl(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  const candidate = /^(wa\.me|api\.whatsapp\.com|whatsapp\.com|www\.whatsapp\.com)\b/i.test(trimmed)
    ? `https://${trimmed}`
    : trimmed;
  try {
    const parsed = new URL(candidate);
    if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && Boolean(parsed.hostname)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function FloatingWhatsappButton() {
  const { settings } = usePublicSettings();
  const [socialWhatsapp, setSocialWhatsapp] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void getSocialLinks()
      .then((links) => {
        if (!live) return;
        const found = links.find((item) => item.platform === 'whatsapp')?.url ?? null;
        setSocialWhatsapp(found);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  const whatsappUrl =
    parseValidWhatsappUrl(settings?.whatsappUrl) ??
    parseValidWhatsappUrl(socialWhatsapp);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const bounds = useMemo(() => {
    const minX = EDGE_PAD;
    const maxX = Math.max(minX, width - BTN_SIZE - EDGE_PAD);
    const minY = Math.max(insets.top, 16) + 56;
    const minBottomClearance = Math.max(insets.bottom, 12) + 12;
    const maxY = Math.max(minY, height - BTN_SIZE - minBottomClearance);
    const defaultY = Math.max(
      minY,
      Math.min(maxY, height - BTN_SIZE - (Math.max(insets.bottom, 12) + TAB_BAR_PILL_HEIGHT + 16)),
    );
    return { minX, maxX, minY, maxY, defaultX: maxX, defaultY };
  }, [width, height, insets.top, insets.bottom]);

  const clampPos = useCallback(
    (x: number, y: number) => ({
      x: Math.round(Math.min(Math.max(x, bounds.minX), bounds.maxX)),
      y: Math.round(Math.min(Math.max(y, bounds.minY), bounds.maxY)),
    }),
    [bounds],
  );

  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [pressed, setPressed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const breatheScale = useRef(new Animated.Value(1)).current;
  const wiggleDegrees = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => { if (mounted) setReducedMotion(enabled); })
      .catch(() => undefined);
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    return () => { mounted = false; listener.remove(); };
  }, []);

  useEffect(() => {
    if (!whatsappUrl || pressed || reducedMotion) {
      breatheScale.setValue(1);
      wiggleDegrees.setValue(0);
      return;
    }
    const breathe = Animated.loop(Animated.sequence([
      Animated.timing(breatheScale, { toValue: 1.06, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(breatheScale, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    const ring = Animated.loop(Animated.sequence([
      ...[-10, 10, -7, 7, -3, 0].map((toValue) =>
        Animated.timing(wiggleDegrees, { toValue, duration: 100, easing: Easing.inOut(Easing.sin), useNativeDriver: true })),
      Animated.delay(4400),
    ]));
    breathe.start();
    ring.start();
    return () => { breathe.stop(); ring.stop(); };
  }, [whatsappUrl, pressed, reducedMotion, breatheScale, wiggleDegrees]);

  const activePos = useMemo(
    () => (pos ? clampPos(pos.x, pos.y) : { x: bounds.defaultX, y: bounds.defaultY }),
    [pos, clampPos, bounds.defaultX, bounds.defaultY],
  );

  const activePosRef = useRef(activePos);
  useEffect(() => {
    activePosRef.current = activePos;
  }, [activePos]);

  const clampPosRef = useRef(clampPos);
  useEffect(() => {
    clampPosRef.current = clampPos;
  }, [clampPos]);

  const urlRef = useRef(whatsappUrl);
  useEffect(() => {
    urlRef.current = whatsappUrl;
  }, [whatsappUrl]);

  const startPosRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          startPosRef.current = activePosRef.current;
          movedRef.current = false;
          setPressed(true);
        },
        onPanResponderMove: (_evt, gestureState) => {
          const dist = Math.hypot(gestureState.dx, gestureState.dy);
          if (!movedRef.current && dist > DRAG_THRESHOLD_PX) {
            movedRef.current = true;
          }
          if (movedRef.current) {
            setPos(
              clampPosRef.current(
                startPosRef.current.x + gestureState.dx,
                startPosRef.current.y + gestureState.dy,
              ),
            );
          }
        },
        onPanResponderRelease: () => {
          setPressed(false);
          if (!movedRef.current && urlRef.current) {
            void Linking.openURL(urlRef.current).catch(() => undefined);
          }
        },
        onPanResponderTerminate: () => {
          setPressed(false);
        },
      }),
    [],
  );

  if (!whatsappUrl) return null;

  return (
    <View
      {...panResponder.panHandlers}
      accessibilityRole="button"
      accessibilityLabel="Chat with us on WhatsApp"
      style={[
        styles.container,
        {
          left: activePos.x,
          top: activePos.y,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <Animated.View style={{ transform: [{ scale: breatheScale }] }}>
        <LinearGradient
          colors={['#8B5E3C', '#A95C3D', '#B84A39']}
          locations={[0, 0.55, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.58 }}
          style={styles.gradient}
        >
          <Animated.View style={{ transform: [{ rotate: wiggleDegrees.interpolate({ inputRange: [-10, 10], outputRange: ['-10deg', '10deg'] }) }] }}>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 14.13c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.2-4.95-4.39-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.51-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.38z"
                fill="#FFFFFF"
              />
            </Svg>
          </Animated.View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    zIndex: 40,
    elevation: 8,
    shadowColor: '#25221F',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
  gradient: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
