"use client";

import { Check, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button, FormField, PasswordField, StatusMessage } from '../../components/ui/auth-ui';
import { ApiError } from '../../lib/api';
import { saveVerificationContext } from './activation';
import { AuthShell } from './auth-shell';
import { useAuth } from './provider';
import { authService, clearPendingReturn, safeCustomerReturn, safeReturn, savePendingReturn } from './service';
import { useCart } from '../cart/cart-provider';

export function AuthForm({ register = false }: { register?: boolean }) {
  const [busy, setBusy] = useState(false); const lock = useRef(false); const errorSummary = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [returnQuery, setReturnQuery] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [confirmValue, setConfirmValue] = useState('');
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isConfirmFocused, setIsConfirmFocused] = useState(false);
  const auth = useAuth(); const cart = useCart(); const router = useRouter();
  useEffect(() => { if (error) errorSummary.current?.focus(); }, [error]);
  useEffect(() => { queueMicrotask(() => setReturnQuery(window.location.search)); }, []);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (lock.current) return; setError(null);
    const form = new FormData(event.currentTarget); const email = String(form.get('email')); const password = String(form.get('password'));
    if (register && (Array.from(password).length < 8 || Array.from(password).length > 128)) { setError(new ApiError(400, 'Please check your password.', { password: ['Use 8–128 characters. Spaces and Unicode are welcome.'] })); return; }
    if (register && password !== form.get('confirm')) { setError(new ApiError(400, 'Passwords must match.', { confirm: ['Enter the same password again.'] })); return; }
    lock.current = true; setBusy(true);
    try {
      if (register) { const result = await authService.register(String(form.get('name')), email, password); saveVerificationContext({ email, delivery: result.delivery, message: result.message, resendAfterSeconds: result.resendAfterSeconds }); const requested = new URLSearchParams(window.location.search).get('returnTo'); if (requested) savePendingReturn(safeCustomerReturn(requested)); router.replace('/check-email'); }
      else { const user = await auth.login({ email, password }); if (user.role === 'CUSTOMER') { try { await cart.mergeGuestAfterLogin(); } catch { /* Keep the guest cart for retry on the next session refresh. */ } } const destination = safeReturn(new URLSearchParams(window.location.search).get('returnTo'), user); clearPendingReturn(); router.replace(destination); }
    } catch (reason) {
      if (register && reason instanceof ApiError && reason.code === 'EMAIL_ALREADY_REGISTERED') saveVerificationContext({ email, delivery: 'requested', message: 'Enter your email to request another verification link if your account is not yet active.', resendAfterSeconds: 0 });
      setError(reason instanceof ApiError ? reason : new ApiError(0, 'Please try again.'));
    }
    finally { lock.current = false; setBusy(false); }
  }
  const fields = error?.fields ?? {};
  const passwordRules = [
    { label: 'At least 8 characters', met: Array.from(passwordValue).length >= 8 },
    { label: 'One lowercase letter (a-z)', met: /[a-z]/.test(passwordValue) },
    { label: 'One uppercase letter (A-Z)', met: /[A-Z]/.test(passwordValue) },
    { label: 'One number (0-9)', met: /\d/.test(passwordValue) },
    { label: 'One special character (!@#$...)', met: /[^A-Za-z0-9]/.test(passwordValue) },
  ];
  const allPasswordRulesMet = passwordRules.every((rule) => rule.met);
  const showPasswordSuggestions = register && isPasswordFocused && !allPasswordRulesMet;
  const passwordsMatch = confirmValue === passwordValue;
  const showConfirmMatch = register && confirmValue.length > 0 && (isConfirmFocused || confirmValue !== passwordValue);
  return <AuthShell register={register} hideBrand title={register ? 'Make Yourself At Home.' : 'Welcome Back'} intro={register ? 'Create your account to begin. We’ll email you an activation link before you sign in.' : 'Sign in to continue making yourself at home.'}>
    <form className={`grid gap-5 ${register ? 'lg:!gap-3' : ''}`} noValidate onSubmit={submit}>
      {register ? (
        <>
          <div className="signup-fields grid gap-[18px] lg:gap-3">
            <FormField id="name" name="name" label="Full name" type="text" required maxLength={100} autoComplete="name" error={fields.name?.join(' ')} />
            <FormField id="email" name="email" label="Email address" type="email" required maxLength={254} autoComplete="email" inputMode="email" error={fields.email?.join(' ')} />
            <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2 md:gap-3.5">
            <PasswordField
              id="password"
              name="password"
              label="Password"
              required
              minLength={8}
              maxLength={256}
              autoComplete="new-password"
              error={fields.password?.join(' ')}
              value={passwordValue}
              onChange={(e) => setPasswordValue(e.target.value)}
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
            />
            <PasswordField
              id="confirm"
              name="confirm"
              label="Confirm password"
              required
              maxLength={256}
              autoComplete="new-password"
              error={fields.confirm?.join(' ')}
              value={confirmValue}
              onChange={(e) => setConfirmValue(e.target.value)}
              onFocus={() => setIsConfirmFocused(true)}
              onBlur={() => setIsConfirmFocused(false)}
            />
            </div>
          </div>
          {showPasswordSuggestions && (
            <div
              aria-live="polite"
              className="signup-password-rules mt-2 grid grid-cols-1 gap-x-3 gap-y-1 rounded-xl border border-[#E5D6C4]/70 bg-[#FAF6F1] px-3 py-2 text-[12px] sm:grid-cols-2 lg:!mt-1.5 lg:!gap-y-0.5 lg:!px-2.5 lg:!py-1 lg:!text-[11px] lg:!leading-[1.3]"
            >
              {passwordRules.map((rule) => (
                <div key={rule.label} className="flex items-center gap-1.5 lg:gap-1">
                  {rule.met ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#4A6343] lg:h-3 lg:w-3" aria-hidden="true" />
                  ) : (
                    <X className="h-3.5 w-3.5 shrink-0 text-[#DC2626] lg:h-3 lg:w-3" aria-hidden="true" />
                  )}
                  <span className={rule.met ? 'font-medium text-[#4A6343]' : 'text-[#6E655B]'}>
                    {rule.label}
                  </span>
                </div>
              ))}
            </div>
          )}
          {showConfirmMatch && (
            <div aria-live="polite" className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium">
              {passwordsMatch ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#4A6343]" aria-hidden="true" />
                  <span className="text-[#4A6343]">Passwords match</span>
                </>
              ) : (
                <>
                  <X className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" aria-hidden="true" />
                  <span className="text-[#DC2626]">Passwords do not match</span>
                </>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <FormField id="email" name="email" label="Email address" type="email" required maxLength={254} autoComplete="email" inputMode="email" error={fields.email?.join(' ')} />
          <PasswordField
            id="password"
            name="password"
            label="Password"
            required
            maxLength={256}
            autoComplete="current-password"
            error={fields.password?.join(' ')}
          />
        </>
      )}
      {error && <div ref={errorSummary} tabIndex={-1} className="outline-none"><StatusMessage>{error.message}</StatusMessage></div>}
      {error?.code === 'EMAIL_NOT_VERIFIED' && <Link className="-mt-2 text-sm font-semibold text-[var(--hl-primary)]" href="/check-email">Resend activation email</Link>}
      {error?.code === 'EMAIL_ALREADY_REGISTERED' && <Link className="text-sm font-semibold text-[var(--hl-primary)]" href="/check-email">Need a verification email?</Link>}
      <Button type="submit" busy={busy} className={`mt-1 w-full ${register ? 'lg:mt-0' : ''}`}>{busy ? (register ? 'Creating account…' : 'Signing in…') : (register ? 'Create account' : 'Sign in')}</Button>
    </form>
    <p className={`mt-8 border-t border-[var(--hl-border)] pt-6 text-sm text-[var(--hl-muted)] ${register ? 'lg:mt-3 lg:pt-3' : ''}`}>{register ? 'Already have an account?' : 'New to Home & Lifestyle?'} <Link className="font-semibold text-[var(--hl-primary)]" href={(register ? '/login' : '/register') + returnQuery}>{register ? 'Sign in' : 'Create an account'}</Link></p>
  </AuthShell>;
}
