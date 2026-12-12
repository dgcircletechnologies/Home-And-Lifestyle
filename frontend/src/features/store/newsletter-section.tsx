'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Mail, Sparkles } from 'lucide-react';
import { BotanicalLeafSvg } from '../../components/storefront-ambient-backdrop';
import { api, ApiError } from '../../lib/api';
import { EditorialSectionHeading } from './editorial-section-heading';

type SubscribeResponse = {
  subscribed: boolean;
  alreadySubscribed: boolean;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  useEffect(() => {
    if (revealed) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rafId = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(rafId);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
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
      const response = await api<SubscribeResponse>('newsletter/subscribe', {
        method: 'POST',
        body: { email: normalized, source: 'web' },
      });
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

  const staggerStyle = (delayMs: number) => ({
    transitionProperty: 'opacity, transform',
    transitionDuration: '600ms',
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    transitionDelay: `${delayMs}ms`,
    opacity: revealed ? 1 : 0,
    transform: revealed ? 'translateY(0)' : 'translateY(20px)',
  });

  return (
    <section
      ref={sectionRef}
      aria-labelledby="newsletter-heading"
      className="relative w-full overflow-hidden bg-[#D7E5D1] py-[clamp(2.5rem,4.5vw,4.25rem)]"
    >
      {/* Translucent botanical leaf silhouettes anchored at far-left and far-right edges */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        <span className="absolute left-0 -bottom-6 h-48 w-36 sm:h-64 sm:w-48 text-[#354B3D] opacity-[0.09] rotate-12"><BotanicalLeafSvg /></span>
        <span className="absolute right-0 -top-6 h-48 w-36 sm:h-64 sm:w-48 text-[#354B3D] opacity-[0.09] -scale-x-100 -rotate-12"><BotanicalLeafSvg /></span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8">
        <div className="rounded-2xl border border-[#354B3D]/12 bg-[#FFF8EF] p-6 sm:p-10 lg:p-12 shadow-[0_14px_40px_-14px_rgba(53,75,61,0.14)]">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
            {/* Left column: editorial copy */}
            <div className="min-w-0">
              <div
                style={staggerStyle(0)}
                className="mb-2.5 flex items-center gap-2 motion-reduce:!opacity-100 motion-reduce:!transform-none"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#D7E5D1]/70 text-[#354B3D] store-newsletter-float">
                  <Mail size={13} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#354B3D]">
                  THE STUDIO NOTE
                </span>
                <Sparkles
                  size={13}
                  strokeWidth={2}
                  className="text-[#354B3D]/75 store-newsletter-float-delayed"
                  aria-hidden="true"
                />
              </div>

              <EditorialSectionHeading id="newsletter-heading"
                lead="First look at new arrivals & quiet living" emphasis="stories"
                style={staggerStyle(90)}
                className="m-0 text-[#354B3D] motion-reduce:!opacity-100 motion-reduce:!transform-none" />

              <p
                style={staggerStyle(180)}
                className="mt-2.5 mb-0 font-sans text-[14px] leading-relaxed text-[#5C645E] sm:text-[15px] motion-reduce:!opacity-100 motion-reduce:!transform-none"
              >
                Seasonal edits, studio notes, and private previews — delivered thoughtfully.
              </p>
            </div>

            {/* Right column: pill form or celebratory confirmation morph */}
            <div
              style={staggerStyle(260)}
              className="w-full motion-reduce:!opacity-100 motion-reduce:!transform-none"
            >
              {confirmation ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="store-newsletter-confirm flex items-center gap-3 rounded-full border border-[#354B3D]/25 bg-[#D7E5D1] px-5 py-3.5 text-[#354B3D]"
                >
                  <CheckCircle2 size={20} strokeWidth={2.2} className="shrink-0 text-[#354B3D]" aria-hidden="true" />
                  <span className="font-sans text-[14px] sm:text-[15px] font-bold text-[#1C1F1D]">
                    {confirmation}
                  </span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="w-full">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      disabled={submitting}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Enter your email address"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'newsletter-error' : undefined}
                      className="h-12 w-full flex-1 rounded-full border border-[#354B3D]/25 bg-white px-5 font-sans text-[14px] text-[#1C1F1D] placeholder:text-[#5C645E]/75 transition-colors focus:border-[#354B3D] focus:outline-none disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="store-newsletter-submit inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#354B3D] px-6 font-sans text-[14px] font-bold text-[#FFF8EF] transition-colors hover:bg-[#26382D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#354B3D] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                          <span>Subscribing…</span>
                        </>
                      ) : (
                        <>
                          <span>Subscribe</span>
                          <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>

                  {error ? (
                    <p
                      id="newsletter-error"
                      role="alert"
                      className="mt-2.5 mb-0 pl-4 font-sans text-[13px] font-medium text-[#B91C1C]"
                    >
                      {error}
                    </p>
                  ) : null}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
