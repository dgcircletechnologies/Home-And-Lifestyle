import React, { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { finishCustomerLogin } from '../navigation/authReturn';
import { ApiError } from '../services/apiClient';
import { authApi } from '../services/authApi';
import { useAuth } from '../state/AuthContext';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { AuthShell } from '../components/AuthShell';
import { FormField } from '../components/FormField';
import { PasswordField } from '../components/PasswordField';

const validEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export function LoginScreen() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'Login'>>();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [resendMessage, setResendMessage] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const locked = useRef(false);
  const submit = async () => {
    if (locked.current) return;
    const cleanEmail = email.trim();
    const errors: Record<string, string> = {};
    if (!cleanEmail) errors.email = 'Enter your email address.';
    else if (!validEmail(cleanEmail)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Enter your password.';
    else if (password.length > 256) errors.password = 'Password is too long.';
    setFieldErrors(errors); setError(''); setErrorCode(''); setResendMessage('');
    if (Object.keys(errors).length) return;
    locked.current = true; setSubmitting(true);
    try {
      const user = await login(cleanEmail, password);
      finishCustomerLogin(navigation, route.params?.returnTo, user.role);
    } catch (cause) {
      if (cause instanceof ApiError) {
        setError(cause.message); setErrorCode(cause.code);
        setFieldErrors(Object.fromEntries(Object.entries(cause.fields).map(([key, messages]) => [key, messages.join(' ')])));
      } else setError(cause instanceof Error ? cause.message : 'Could not sign in. Please try again.');
    } finally { locked.current = false; setSubmitting(false); }
  };
  const resend = async () => {
    if (resending || !email.trim()) return;
    setResending(true); setResendMessage('');
    try {
      const result = await authApi.resendActivation(email.trim());
      setResendMessage(result.delivery === 'failed' ? 'We could not send the email. Please try again.'
        : result.message || 'If your account needs activation, a new link has been requested.');
    } catch (cause) { setResendMessage(cause instanceof Error ? cause.message : 'Could not request an activation email.'); }
    finally { setResending(false); }
  };
  return <AuthShell title={<><Text style={{ fontFamily: theme.fonts.cormorantRegular, fontStyle: 'normal' }}>Welcome</Text>{' '}<Text style={{ fontFamily: theme.fonts.cormorantItalic, fontStyle: 'italic', paddingRight: 4 }}>back</Text></>} editorialTitle intro="Sign in to continue making yourself at home."
    footer={<View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 }}>
      <AppText variant="body" style={{ fontSize: 14 }}>New to Home &amp; Lifestyle?</AppText>
      <Pressable accessibilityRole="link" onPress={() => navigation.navigate('Register',
        { returnTo: route.params?.returnTo })}>
        <AppText variant="bodyMedium" style={{ color: theme.colors.accent, fontSize: 14 }}>Create Account</AppText>
      </Pressable>
    </View>}>
    <View style={{ gap: 17 }}>
      <FormField label="Email" value={email} onChangeText={value => { setEmail(value); setErrorCode(''); setFieldErrors(previous => ({ ...previous, email: '' })); }}
        error={fieldErrors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email"
        textContentType="emailAddress" maxLength={254} returnKeyType="next" />
      <PasswordField label="Password" value={password}
        onChangeText={value => { setPassword(value); setFieldErrors(previous => ({ ...previous, password: '' })); }}
        error={fieldErrors.password} autoComplete="current-password" textContentType="password"
        maxLength={256} returnKeyType="go" onSubmitEditing={() => { void submit(); }} />
      {error ? <AppText variant="navLabel" accessibilityRole="alert" style={{ color: theme.colors.error }}>
        {error}</AppText> : null}
      {errorCode === 'EMAIL_NOT_VERIFIED' ? <View style={{ gap: 8 }}>
        <AppText variant="navLabel">Verify your email before signing in. Check your inbox for the activation link.</AppText>
        <AppButton variant="outline" loading={resending} onPress={() => { void resend(); }}>Resend activation email</AppButton>
        {resendMessage ? <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary }}>{resendMessage}</AppText> : null}
      </View> : null}
      <AppButton variant="primary" loading={isSubmitting} onPress={() => { void submit(); }}>Sign In</AppButton>
    </View>
  </AuthShell>;
}
