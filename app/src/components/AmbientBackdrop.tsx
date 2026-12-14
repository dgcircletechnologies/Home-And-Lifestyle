import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { theme } from '../config/theme';

export type AmbientBackdropProps = { variant?: 'default' | 'quiet' };

/** Decorative edge artwork; keep it behind content in a positioned parent. */
export function AmbientBackdrop({ variant = 'default' }: AmbientBackdropProps) {
  const opacity = variant === 'quiet' ? 0.38 : 0.62;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Svg width="100%" height="100%" viewBox="0 0 390 850" preserveAspectRatio="xMidYMid slice">
        <Circle cx="-34" cy="140" r="124" fill={theme.colors.backgroundAlt} opacity={opacity} />
        <Circle cx="405" cy="706" r="148" fill={theme.colors.surfaceMuted} opacity={opacity * 0.7} />
        <Circle cx="373" cy="68" r="69" fill={theme.colors.warmTaupe} opacity={0.10 * opacity} />
        <Path d="M-12 398 C34 356 55 305 46 244 M25 365 C4 343 -4 325 -3 304 M35 340 C58 329 69 310 74 286 M44 288 C20 278 11 259 8 235" stroke={theme.colors.warmTaupe} strokeWidth="1.6" opacity={0.15 * opacity} fill="none" strokeLinecap="round" />
        <Path d="M-3 305 C14 295 25 300 29 313 C13 319 4 315 -3 305 Z M74 286 C60 285 49 294 49 309 C63 307 72 299 74 286 Z M8 235 C18 247 26 252 43 249 C39 232 26 226 8 235 Z" fill={theme.colors.softGrey} opacity={0.10 * opacity} />
        <Path d="M405 530 C358 556 338 600 342 655 M379 546 C380 568 374 582 357 596 M345 630 C367 622 380 629 389 643" stroke={theme.colors.warmTaupe} strokeWidth="1.5" opacity={0.14 * opacity} fill="none" strokeLinecap="round" />
        <Path d="M357 596 C364 579 379 572 391 578 C387 592 375 601 357 596 Z M389 643 C372 646 359 641 354 628 C368 624 381 630 389 643 Z" fill={theme.colors.softGrey} opacity={0.10 * opacity} />
      </Svg>
    </View>
  );
}
