import React, { useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, TextInput, View } from 'react-native';
import { useIsFocused, useNavigation, type NavigationProp } from '@react-navigation/native';
import { X } from 'lucide-react-native';
import { theme } from '../config/theme';
import { apiClient } from '../services/apiClient';
import { subscribeNewsletter } from '../services/newsletterService';
import { useAuth } from '../state/AuthContext';
import { useInitialLoad } from '../state/InitialLoadContext';
import type { StoreStackParams } from '../navigation';
import type { Promotion } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

type PopupCoupon = { id: string; code: string; title: string; discountType: 'FIXED' | 'PERCENTAGE'; discountValue: number; minOrderAmount: number | null; expiresAt: string | null };
type PopupItem = { type: 'coupon'; data: PopupCoupon } | { type: 'offer'; data: Promotion };
const INITIAL_DELAY_MS = 25_000;
const NEXT_DELAY_MS = 45_000;
const seen = new Set<string>();
const key = (item: PopupItem) => `${item.type}:${item.data.id}`;
const expiry = (item: PopupItem) => item.type === 'coupon' ? item.data.expiresAt : item.data.endDate;
const valid = (item: PopupItem) => !expiry(item) || Date.parse(expiry(item)!) > Date.now();
const discount = (item: PopupItem) => item.data.discountType === 'FIXED'
  ? `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(item.data.discountValue)}`
  : `${item.data.discountValue}%`;

export function OfferPopupManager({ offers }: { offers: Promotion[] }) {
  const { user, isRestoring } = useAuth();
  const { initialReady } = useInitialLoad();
  const focused = useIsFocused();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const [coupons, setCoupons] = useState<PopupCoupon[]>([]);
  const [current, setCurrent] = useState<PopupItem | null>(null);
  const [remaining, setRemaining] = useState(INITIAL_DELAY_MS);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [email, setEmail] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [clock, setClock] = useState(Date.now());
  const lastTick = useRef(Date.now());
  const guest = !user;
  const queue: PopupItem[] = [
    ...(guest ? coupons.map(data => ({ type: 'coupon' as const, data })) : []),
    ...(user?.role === 'ADMIN' ? [] : offers.map(data => ({ type: 'offer' as const, data }))),
  ].filter(item => valid(item) && !seen.has(key(item)));

  useEffect(() => {
    const listener = AppState.addEventListener('change', state => setAppActive(state === 'active'));
    return () => listener.remove();
  }, []);
  useEffect(() => {
    if (isRestoring || !guest) { setCoupons([]); return; }
    let live = true;
    void apiClient<PopupCoupon[]>('coupons/popup', { auth: false })
      .then(items => { if (live) setCoupons(Array.isArray(items) ? items : []); })
      .catch(() => { if (live) setCoupons([]); });
    return () => { live = false; };
  }, [guest, isRestoring]);
  useEffect(() => {
    if (!initialReady || isRestoring || !focused || !appActive || !queue.length || current) return;
    lastTick.current = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      setRemaining(value => Math.max(0, value - (now - lastTick.current)));
      lastTick.current = now;
    }, 250);
    return () => clearInterval(timer);
  }, [initialReady, isRestoring, focused, appActive, queue.length, current]);
  useEffect(() => {
    if (remaining === 0 && initialReady && focused && appActive && !current && queue.length) setCurrent(queue[0]);
  }, [remaining, initialReady, focused, appActive, current, queue]);
  useEffect(() => {
    if (!current) return;
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [current]);
  useEffect(() => {
    if (!current || (valid(current) && !(current.type === 'coupon' && !guest))) return;
    seen.add(key(current));
    setCurrent(null);
    setRemaining(NEXT_DELAY_MS);
  }, [clock, current, guest]);

  const dismiss = () => {
    if (!current) return;
    seen.add(key(current));
    setCurrent(null);
    setRemaining(NEXT_DELAY_MS);
    setEmail(''); setRevealed(false); setError(''); setBusy(false);
  };
  const subscribe = async () => {
    if (!current || current.type !== 'coupon' || busy) return;
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) { setError('Enter a valid email address.'); return; }
    setBusy(true); setError('');
    try {
      await subscribeNewsletter(normalized);
      setRevealed(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not subscribe. Please try again.'); }
    finally { setBusy(false); }
  };
  const openOffer = () => {
    if (!current || current.type !== 'offer') return;
    const offer = current.data;
    dismiss();
    if (offer.targetType === 'PRODUCT') navigation.navigate('ProductDetail', { slug: offer.targetSlug });
    else navigation.navigate('CategoryProducts', { slug: offer.targetSlug });
  };
  const secondsLeft = current && expiry(current) ? Math.max(0, Math.ceil((Date.parse(expiry(current)!) - clock) / 1000)) : null;
  return <Modal visible={!!current && focused && appActive && valid(current)} transparent animationType="fade"
    statusBarTranslucent onRequestClose={dismiss}>
    <Pressable onPress={dismiss} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20,
      backgroundColor: 'rgba(37,34,31,0.4)' }}>
      {current ? <Pressable onPress={() => undefined} style={{ width: '100%', maxWidth: 350,
        borderRadius: 20, backgroundColor: theme.colors.white, padding: 22, gap: 12 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close offer" onPress={dismiss}
          style={{ alignSelf: 'flex-end', padding: 4 }}><X size={20} color={theme.colors.charcoal} /></Pressable>
        <AppText style={{ color: theme.colors.caramelBrown, fontFamily: theme.fonts.manropeBold,
          fontSize: 11, letterSpacing: 1.2 }}>LIMITED TIME OFFER</AppText>
        <AppText style={{ fontFamily: theme.fonts.cormorantBold, fontSize: 32, lineHeight: 36,
          color: theme.colors.charcoal }}>Save {discount(current)} on something lovely.</AppText>
        <AppText style={{ color: theme.colors.muted, fontSize: 14, lineHeight: 21 }}>
          {current.type === 'coupon' ? revealed ? `Use code ${current.data.code} on your next order.`
            : 'Enter your email to unlock your welcome code.'
            : `${current.data.title || 'Limited-time savings'} on ${current.data.targetName}. Applied on qualifying pieces.`}
        </AppText>
        {current.type === 'coupon' && current.data.minOrderAmount ? <AppText variant="navLabel">
          On orders above ₹{current.data.minOrderAmount}.</AppText> : null}
        {secondsLeft !== null ? <AppText variant="navLabel">{Math.floor(secondsLeft / 60)}m {secondsLeft % 60}s left</AppText> : null}
        {current.type === 'coupon' && !revealed ? <>
          <TextInput accessibilityLabel="Email address" value={email} onChangeText={setEmail}
            placeholder="Enter your email address" autoCapitalize="none" keyboardType="email-address"
            style={{ borderWidth: 1, borderColor: theme.colors.softBeige, borderRadius: 12,
              paddingHorizontal: 14, minHeight: 46, fontFamily: theme.fonts.manropeRegular }} />
          {error ? <AppText accessibilityRole="alert" style={{ color: theme.colors.error }}>{error}</AppText> : null}
          <AppButton disabled={busy} onPress={() => { void subscribe(); }}>Get my discount</AppButton>
        </> : <AppButton onPress={() => {
          if (current.type === 'offer') openOffer();
          else { dismiss(); navigation.navigate('Main', { screen: 'Shop' }); }
        }}>{current.type === 'offer' ? 'Click here to avail' : 'Shop and save'}</AppButton>}
      </Pressable> : null}
    </Pressable>
  </Modal>;
}
