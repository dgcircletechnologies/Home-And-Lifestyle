'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { BotanicalLeafSvg } from '../../components/storefront-ambient-backdrop';
import { api, ApiError } from '../../lib/api';
import { EditorialSectionHeading } from './editorial-section-heading';

type SubscribeResponse = {
  subscribed: boolean;
  alreadySubscribed: boolean;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function NewsletterEnvelopeArt() {
  return <>
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" fill="none">
      <path className="store-newsletter-arch store-newsletter-arch-1" d="M180 53C124 47 65 65 16 112M180 53C236 47 295 65 344 112" stroke="rgba(255,255,255,.35)" strokeWidth="1.4" />
      <path className="store-newsletter-arch store-newsletter-arch-2" d="M180 42C103 34 43 51 -18 95M180 42C257 34 317 51 378 95" stroke="rgba(244,239,230,.35)" strokeWidth="1.2" />
      <path className="store-newsletter-arch store-newsletter-arch-3" d="M180 31C86 18 24 31 -35 69M180 31C274 18 336 31 395 69" stroke="rgba(255,255,255,.35)" strokeWidth="1" />
      <circle className="store-newsletter-dot store-newsletter-dot-1" cx="45" cy="83" r="2" fill="rgba(255,255,255,.6)" />
      <circle className="store-newsletter-dot store-newsletter-dot-2" cx="315" cy="83" r="2" fill="rgba(255,255,255,.6)" />
    </svg>
    <svg aria-hidden="true" className="store-newsletter-envelope relative mx-auto block w-[210px] drop-shadow-[0_8px_15px_rgba(37,34,31,0.08)]" viewBox="0 0 220 180" fill="none">
      <path d="M25 77L110 18L195 77V150H25V77Z" fill="#FFFFFF" stroke="#E5D6C4" strokeWidth="1.5" />
      <rect x="48" y="53" width="112" height="95" rx="5" fill="#E5D6C4" transform="rotate(-6 48 53)" />
      <rect x="60" y="43" width="112" height="100" rx="5" fill="#F4EFE6" transform="rotate(5 60 43)" />
      <rect x="52" y="48" width="116" height="101" rx="5" fill="#F4EFE6" stroke="#E5D6C4" />
      <circle cx="75" cy="72" r="7" fill="#D5BCA1" opacity=".7" />
      <path d="M91 72H145M68 94H151M68 107H139M68 120H146" stroke="#AAA093" strokeOpacity=".3" strokeWidth="2" strokeLinecap="round" />
      <path d="M25 78L110 131L195 78V151C195 155 192 158 188 158H32C28 158 25 155 25 151V78Z" fill="#FFFFFF" stroke="#E5D6C4" strokeWidth="1.5" />
      <path d="M25 153L110 101L195 153" fill="#FFFFFF" stroke="#E5D6C4" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  </>;
}

function FloatingEnvelope({ className }: { className: string }) {
  return <div aria-hidden="true" className={`pointer-events-none absolute rounded-lg shadow-[0_6px_16px_rgba(115,77,48,0.12)] ${className}`}>
    <svg viewBox="0 0 120 84" fill="none" className="h-full w-full">
      <rect x="0.75" y="0.75" width="118.5" height="82.5" rx="8" fill="#FFFDF9" stroke="#E6D6C4" strokeWidth="1.5" />
      <path d="M5 8L60 51L115 8" stroke="#E6D6C4" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5 77L46 40M115 77L74 40" stroke="#E6D6C4" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  </div>;
}

export function NewsletterSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const emailMeasureRef = useRef<HTMLSpanElement>(null);
  const [pillWidth, setPillWidth] = useState(540);
  const [revealed, setRevealed] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  useEffect(() => {
    const measured = emailMeasureRef.current?.getBoundingClientRect().width ?? 0;
    const nextWidth = Math.min(780, Math.max(540, Math.ceil(measured + 260)));
    setPillWidth(nextWidth);
  }, [email]);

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
      className="store-newsletter-section relative w-full overflow-hidden bg-[#EFE5D8] py-[clamp(2.75rem,4.95vw,4.675rem)] md:py-20 lg:py-24"
    >
      {/* Translucent botanical leaf silhouettes anchored at far-left and far-right edges */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none md:hidden">
        <span className="absolute left-0 -bottom-6 h-48 w-36 sm:h-64 sm:w-48 text-store-taupe opacity-[0.12] rotate-12"><BotanicalLeafSvg /></span>
        <span className="absolute right-0 -top-6 h-48 w-36 sm:h-64 sm:w-48 text-store-taupe opacity-[0.12] -scale-x-100 -rotate-12"><BotanicalLeafSvg /></span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8">
        <div className="store-newsletter-mobile-card mx-auto max-w-[360px] overflow-hidden rounded-3xl border border-store-taupe/20 bg-white shadow-[0_14px_38px_rgba(37,34,31,0.10)] md:hidden">
          <div className="store-newsletter-mobile-hero relative overflow-hidden pt-10 pb-2">
            <NewsletterEnvelopeArt />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/85 to-transparent" />
          </div>
          <div className="relative z-10 -mt-10 px-6 pb-7 text-center">
            <EditorialSectionHeading id="newsletter-heading-mobile" lead="The Studio" emphasis="Note"
              style={staggerStyle(0)}
              className="m-0 pr-0.5 text-store-charcoal motion-reduce:!opacity-100 motion-reduce:!transform-none" />
            <p style={staggerStyle(90)} className="mx-auto mt-2 mb-0 max-w-[260px] font-sans text-sm leading-relaxed text-store-grey motion-reduce:!opacity-100 motion-reduce:!transform-none">
              Get new arrivals and styling ideas in your inbox.
            </p>
            <div style={staggerStyle(180)} className="mt-5 motion-reduce:!opacity-100 motion-reduce:!transform-none">
              {confirmation ? <div role="status" aria-live="polite" className="store-newsletter-confirm flex items-center justify-center gap-2 rounded-xl border border-store-taupe/30 bg-store-beige px-4 py-3 text-sm font-semibold text-store-charcoal">
                <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" /><span>{confirmation}</span>
              </div> : <form onSubmit={handleSubmit} noValidate className="w-full">
                <label htmlFor="newsletter-email-mobile" className="sr-only">Email address</label>
                <input id="newsletter-email-mobile" type="email" inputMode="email" autoComplete="email"
                  value={email} disabled={submitting} onChange={(event) => { setEmail(event.target.value); if (error) setError(''); }}
                  placeholder="Your email" aria-invalid={Boolean(error)} aria-describedby={error ? 'newsletter-error-mobile' : undefined}
                  className="store-newsletter-mobile-input w-full rounded-xl border border-store-taupe/50 bg-white px-4 py-3 font-sans text-sm text-store-charcoal placeholder:text-store-grey focus:border-store-caramel focus:outline-none focus:ring-2 focus:ring-store-caramel/20 disabled:opacity-60" />
                <button type="submit" disabled={submitting}
                  className="btn-primary-gradient store-newsletter-mobile-submit mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 font-sans text-sm font-semibold text-white shadow-[0_8px_20px_rgba(139,94,60,0.28)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-charcoal disabled:opacity-70">
                  {submitting ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /><span>Subscribing…</span></> : <span>Subscribe</span>}
                </button>
                {error && <p id="newsletter-error-mobile" role="alert" className="mt-2.5 mb-0 text-left font-sans text-[15px] font-medium text-[#B91C1C]">{error}</p>}
              </form>}
            </div>
            <p className="mt-3.5 mb-0 font-sans text-[13px] text-store-grey/85">No spam. Unsubscribe anytime.</p>
          </div>
        </div>
      </div>
        <div className="store-newsletter-desktop-banner relative hidden w-full flex-col items-center overflow-hidden px-6 md:-my-20 md:flex md:py-20 lg:-my-24 lg:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {[240, 420, 620, 840].map(diameter => <span key={diameter} className="absolute left-1/2 top-[38%] rounded-full border border-white/40" style={{ width: diameter, height: diameter, transform: 'translate(-50%, -50%)' }} />)}
          </div>
          <FloatingEnvelope className="store-envelope-down-1 top-0 left-[6%] h-[58px] w-[82px] -rotate-[14deg]" />
          <FloatingEnvelope className="store-envelope-up-1 top-0 right-[6%] h-[66px] w-[94px] rotate-[10deg]" />
          <FloatingEnvelope className="store-envelope-down-2 top-0 left-[13%] h-[75px] w-[108px] rotate-[22deg]" />
          <FloatingEnvelope className="store-envelope-down-3 top-0 -left-5 h-[85px] w-[120px] -rotate-[10deg]" />
          <FloatingEnvelope className="store-envelope-up-2 top-0 -right-4 h-[88px] w-[124px] rotate-[16deg]" />
          <FloatingEnvelope className="store-envelope-up-3 top-0 -right-8 h-[100px] w-[144px] -rotate-[12deg]" />
          <div className="relative z-10 mx-auto flex w-full max-w-[min(92vw,780px)] flex-col items-center text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-[#FAF2E6]/90 px-4 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#25221F] shadow-[0_2px_10px_rgba(115,77,48,0.06)]"><span aria-hidden="true">✦</span>The Studio Dispatch</span>
            <h2 id="newsletter-heading" style={staggerStyle(0)} className="store-editorial-section-title mt-5 mb-0 pr-1 text-[#25221F] motion-reduce:!opacity-100 motion-reduce:!transform-none">The Studio <em>Note</em></h2>
            <p style={staggerStyle(90)} className="mt-3 mb-0 max-w-md font-sans text-[16px] leading-relaxed text-[#332C26] motion-reduce:!opacity-100 motion-reduce:!transform-none md:text-[17px]">Get new arrivals and styling ideas in your inbox.</p>
            <div style={{ ...staggerStyle(180), width: `${pillWidth}px` }} className="mt-8 max-w-[min(92vw,780px)] transition-[width,max-width] duration-200 ease-out motion-reduce:!opacity-100 motion-reduce:!transform-none">
              {confirmation ? <div role="status" aria-live="polite" className="store-newsletter-confirm flex items-center justify-center gap-3 rounded-full border border-[#FFFFFF]/70 bg-[#FFFFFF] px-5 py-3.5 text-[#25221F]">
                <CheckCircle2 size={20} strokeWidth={2.2} className="shrink-0" aria-hidden="true" /><span className="font-sans text-[16px] font-bold">{confirmation}</span>
              </div> : <form onSubmit={handleSubmit} noValidate className="relative w-full">
                <span ref={emailMeasureRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 whitespace-pre font-sans text-[15px]">{email || 'Enter your email'}</span>
                <div className="store-newsletter-desktop-form flex w-full items-center gap-3 rounded-full border border-white/80 bg-white p-1.5 pl-5 shadow-[0_10px_30px_rgba(115,77,48,0.12)]">
                  <Mail size={20} strokeWidth={1.8} className="shrink-0 text-[#25221F]" aria-hidden="true" />
                  <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                  <input id="newsletter-email" type="email" inputMode="email" autoComplete="email" value={email} disabled={submitting}
                    onChange={(event) => { setEmail(event.target.value); if (error) setError(''); }} placeholder="Enter your email"
                    aria-invalid={Boolean(error)} aria-describedby={error ? 'newsletter-error' : undefined}
                    className="min-w-0 flex-1 border-0 bg-transparent !p-0 font-sans !text-[15px] text-[#25221F] placeholder:text-[#7A7168] !outline-none focus:border-0 focus:!outline-none focus:ring-0 focus-visible:!outline-none focus-visible:!ring-0 disabled:opacity-60" />
                  <button type="submit" disabled={submitting} className="btn-primary-gradient store-newsletter-desktop-submit inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 py-3 font-sans text-[15px] font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25221F] disabled:cursor-not-allowed disabled:opacity-70">
                    {submitting ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /><span>Subscribing…</span></> : <><span>Subscribe</span><ArrowRight size={16} aria-hidden="true" /></>}
                  </button>
                </div>
                {error ? <p id="newsletter-error" role="alert" className="mt-2.5 mb-0 pl-4 text-left font-sans text-[15px] font-medium text-[#A63D32]">{error}</p> : null}
              </form>}
            </div>
            <p className="mt-5 mb-0 inline-flex items-center gap-4 whitespace-nowrap font-sans text-[13px] text-[#4A3F35]"><span aria-hidden="true" className="h-px w-10 bg-[#8B5E3C]/35 sm:w-14" />No spam. Unsubscribe anytime.<span aria-hidden="true" className="h-px w-10 bg-[#8B5E3C]/35 sm:w-14" /></p>
          </div>
        </div>
    </section>
  );
}
