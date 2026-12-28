import React, { useRef, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Check, EnvelopeSimple, X } from 'phosphor-react-native';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { ApiError } from '../services/apiClient';
import { authApi, type VerificationResponse } from '../services/authApi';
import { useAuth } from '../state/AuthContext';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { AuthShell } from '../components/AuthShell';
import { FormField } from '../components/FormField';
import { PasswordField } from '../components/PasswordField';

const validEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
export function RegisterScreen() {
  const { height: h } = useWindowDimensions();
  const signupSizing = {
    outerPadding: clamp(h * 0.018, 8, 24), cardPadding: clamp(h * 0.024, 14, 28),
    brandMargin: clamp(h * 0.009, 4, 12), brandSize: clamp(h * 0.016, 11, 13), headingSize: clamp(h * 0.032, 21, 31),
    subtitleSize: clamp(h * 0.016, 12, 14), sectionGap: clamp(h * 0.0125, 6, 13),
    footerGap: clamp(h * 0.014, 8, 16),
  };
  const fieldHeight = clamp(h * 0.052, 38, 46);
  const labelFontSize = clamp(h * 0.0145, 11.2, 13);
  const inputFontSize = clamp(h * 0.017, 13, 15);
  const fieldSizing = { fieldHeight, labelFontSize, inputFontSize, labelGap: clamp(h * 0.005, 3, 5) };
  const formGap = clamp(h * 0.0125, 6.4, 13);
  const buttonHeight = clamp(h * 0.052, 38, 46);
  const buttonFontSize = clamp(h * 0.017, 13, 15);
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'Register'>>();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [resendMessage, setResendMessage] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isConfirmFocused, setIsConfirmFocused] = useState(false);
  const locked = useRef(false);
  const passwordRules = [
    { label: '8+ characters', met: Array.from(password).length >= 8 },
    { label: 'Lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Number', met: /\d/.test(password) },
    { label: 'Special character', met: /[^A-Za-z0-9]/.test(password) },
  ];
  const showPasswordRules = isPasswordFocused && !passwordRules.every(rule => rule.met);
  const showConfirmMatch = confirm.length > 0 && (isConfirmFocused || confirm !== password);
  const submit = async () => {
    if (locked.current) return;
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const errors: Record<string, string> = {};
    if (!cleanName) errors.name = 'Enter your full name.';
    else if (cleanName.length > 100) errors.name = 'Use 100 characters or fewer.';
    if (!cleanEmail) errors.email = 'Enter your email address.';
    else if (!validEmail(cleanEmail)) errors.email = 'Enter a valid email address.';
    const length = Array.from(password).length;
    if (length < 8 || length > 128 || password.length > 256)
      errors.password = 'Use 8–128 characters. Spaces and Unicode are welcome.';
    if (!confirm) errors.confirm = 'Confirm your password.';
    else if (password !== confirm) errors.confirm = 'Passwords must match.';
    setFieldErrors(errors); setError(''); setErrorCode('');
    if (Object.keys(errors).length) return;
    locked.current = true; setSubmitting(true);
    try { setResult(await register({ name: cleanName, email: cleanEmail, password })); }
    catch (cause) {
      if (cause instanceof ApiError) {
        setError(cause.message); setErrorCode(cause.code);
        setFieldErrors(Object.fromEntries(Object.entries(cause.fields).map(([key, messages]) => [key, messages.join(' ')])));
      } else setError(cause instanceof Error ? cause.message : 'Could not create your account. Please try again.');
    } finally { locked.current = false; setSubmitting(false); }
  };
  const resend = async () => {
    if (resending) return;
    setResending(true); setResendMessage('');
    try {
      const next = await authApi.resendActivation(email.trim());
      setResult(next);
      setResendMessage(next.delivery === 'failed' ? 'We could not send the email. Please try again.'
        : next.message || 'If your account needs activation, a new link has been requested.');
    } catch (cause) { setResendMessage(cause instanceof Error ? cause.message : 'Could not request another activation email.'); }
    finally { setResending(false); }
  };
  return <AuthShell compact={!result} signupSizing={!result ? signupSizing : undefined} title={result ? 'One More Step' : 'Make Yourself At Home'}
    intro={result ? 'Verify your email before signing in.'
      : 'Create your account to begin. We’ll email you an activation link before you sign in.'}
    footer={!result ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 }}>
      <AppText variant="body" style={{ fontSize: clamp(h * 0.016, 12, 14), lineHeight: clamp(h * 0.025, 16, 20) }}>Already have an account?</AppText>
      <Pressable accessibilityRole="link" onPress={() => navigation.navigate('Login',
        { returnTo: route.params?.returnTo })}>
        <AppText variant="bodyMedium" style={{ color: theme.colors.accent, fontSize: clamp(h * 0.016, 12, 14), lineHeight: clamp(h * 0.025, 16, 20) }}>Sign In</AppText>
      </Pressable>
    </View> : undefined}>
    {result ? <View style={{ gap: 15 }}>
      <View style={{ width: 52, height: 52, borderRadius: theme.radii.pill,
        alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surfaceMuted }}>
        <EnvelopeSimple color={theme.colors.accent} size={24} weight="regular" />
      </View>
      <AppText variant="sectionHeading" style={{ fontSize: 30, lineHeight: 35 }}>
        {result.delivery === 'failed' ? 'Your account is ready' : 'Check your inbox'}
      </AppText>
      <AppText variant="body" style={{ fontSize: 14, lineHeight: 22 }}>
        {result.delivery === 'failed'
          ? 'Your account was created, but the verification email could not be sent. Request another link before signing in.'
          : result.delivery === 'accepted'
            ? `Please check ${email.trim()} for an activation link. Verify your email before signing in.`
            : `If your account still needs activation, please check ${email.trim()} for a verification link.`}
      </AppText>
      <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary }}>{result.message}</AppText>
      {resendMessage ? <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary }}>{resendMessage}</AppText> : null}
      {result.delivery === 'failed' ? <AppButton variant="outline" loading={resending}
        onPress={() => { void resend(); }}>Resend verification email</AppButton> : null}
      <AppButton variant="primary" onPress={() => navigation.navigate('Login',
        { returnTo: route.params?.returnTo })}>Go to Sign In</AppButton>
    </View> : <View style={{ gap: formGap }}>
      <FormField compact {...fieldSizing} label="Full Name" value={name} onChangeText={value => { setName(value); setFieldErrors(previous => ({ ...previous, name: '' })); }}
        error={fieldErrors.name} autoComplete="name" textContentType="name" maxLength={100}
        autoCapitalize="words" returnKeyType="next" />
      <FormField compact {...fieldSizing} label="Email" value={email} onChangeText={value => { setEmail(value); setFieldErrors(previous => ({ ...previous, email: '' })); }}
        error={fieldErrors.email} keyboardType="email-address" autoCapitalize="none"
        autoComplete="email" textContentType="emailAddress" maxLength={254} returnKeyType="next" />
      <PasswordField compact {...fieldSizing} label="Password" value={password}
        onChangeText={value => { setPassword(value); setFieldErrors(previous => ({ ...previous, password: '' })); }}
        onFocus={() => setIsPasswordFocused(true)} onBlur={() => setIsPasswordFocused(false)}
        error={fieldErrors.password} autoComplete="new-password" textContentType="newPassword"
        maxLength={256} returnKeyType="next" />
      <PasswordField compact {...fieldSizing} label="Confirm Password" value={confirm}
        onChangeText={value => { setConfirm(value); setFieldErrors(previous => ({ ...previous, confirm: '' })); }}
        onFocus={() => setIsConfirmFocused(true)} onBlur={() => setIsConfirmFocused(false)}
        error={fieldErrors.confirm} autoComplete="new-password" textContentType="newPassword"
        maxLength={256} returnKeyType="go" onSubmitEditing={() => { void submit(); }} />
      {showPasswordRules ? <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 3, borderWidth: 1,
        borderColor: theme.colors.border, borderRadius: 12, backgroundColor: theme.colors.background,
        paddingHorizontal: 10, paddingVertical: clamp(h * 0.007, 4, 7) }}>
        {passwordRules.map(rule => <View key={rule.label} style={{ width: '48%', flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          {rule.met ? <Check size={13} color="#4A6343" /> : <X size={13} color="#DC2626" />}
          <AppText variant="navLabel" style={{ fontSize: clamp(h * 0.0145, 11.2, 12), lineHeight: 15,
            color: rule.met ? '#4A6343' : theme.colors.inkSecondary }}>{rule.label}</AppText>
        </View>)}
      </View> : null}
      {showConfirmMatch ? <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {confirm === password ? <Check size={13} color="#4A6343" /> : <X size={13} color="#DC2626" />}
        <AppText variant="navLabel" style={{ fontSize: clamp(h * 0.0145, 11.2, 12), lineHeight: 15,
          color: confirm === password ? '#4A6343' : '#DC2626' }}>{confirm === password ? 'Passwords match' : 'Passwords do not match'}</AppText>
      </View> : null}
      {error ? <AppText variant="navLabel" accessibilityRole="alert" style={{ color: theme.colors.error }}>{error}</AppText> : null}
      {errorCode === 'EMAIL_ALREADY_REGISTERED' ? <View style={{ gap: 8 }}>
        <AppText variant="navLabel">If your account is not active yet, request another verification link.</AppText>
        <AppButton variant="outline" loading={resending} onPress={() => { void resend(); }}>
          Request verification email
        </AppButton>
        {resendMessage ? <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary }}>{resendMessage}</AppText> : null}
      </View> : null}
      <AppButton variant="primary" loading={isSubmitting} contentStyle={{ height: buttonHeight, minHeight: buttonHeight, paddingVertical: 0 }}
        textStyle={{ fontSize: buttonFontSize }} onPress={() => { void submit(); }}>Create Account</AppButton>
    </View>}
  </AuthShell>;
}
