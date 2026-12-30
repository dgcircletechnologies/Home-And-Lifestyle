'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { rupees, type HeroSlide } from './catalog';
import { HeroRevealTitle } from './home-hero-carousel';
import { CategoryOfferBadge } from './storefront-ui';

const SLIDE_INTERVAL_MS = 5000;

export function EditorialHeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const count = slides.length;
  // Edge clones let the track finish moving in either direction before resetting its position.
  const panels = count > 1 ? [slides[count - 1], ...slides, slides[0]] : slides;
  const [physicalIndex, setPhysicalIndex] = useState(count > 1 ? 1 : 0);
  const [sliding, setSliding] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const remainingMs = useRef(SLIDE_INTERVAL_MS);
  const logicalIndex = count > 1 ? (physicalIndex - 1 + count) % count : 0;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReducedMotion(media.matches);
      if (media.matches) {
        setTransitionEnabled(false);
        setSliding(false);
        setPhysicalIndex(current => (count > 1 && current === count + 1 ? 1 : current === 0 && count > 1 ? count : current));
      } else {
        setTransitionEnabled(true);
      }
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [count]);

  const move = useCallback(
    (direction: 1 | -1) => {
      if (sliding || !count) return;
      const next = (logicalIndex + direction + count) % count;
      setAnnouncement(`Showing ${slides[next].title}, slide ${next + 1} of ${count}`);
      setTimerKey(value => value + 1);
      if (count === 1) return;
      if (reducedMotion) {
        setTransitionEnabled(false);
        setPhysicalIndex(next + 1);
        return;
      }
      setTransitionEnabled(true);
      setSliding(true);
      setPhysicalIndex(value => value + direction);
    },
    [count, logicalIndex, reducedMotion, slides, sliding],
  );

  useEffect(() => {
    remainingMs.current = SLIDE_INTERVAL_MS;
  }, [logicalIndex, reducedMotion, timerKey]);

  useEffect(() => {
    if (hovered || focused || reducedMotion || sliding || count <= 1) return;
    const startedAt = performance.now();
    const timer = window.setTimeout(() => move(1), remainingMs.current);
    return () => {
      window.clearTimeout(timer);
      remainingMs.current = Math.max(0, remainingMs.current - (performance.now() - startedAt));
    };
  }, [count, focused, hovered, logicalIndex, move, reducedMotion, sliding, timerKey]);

  const select = (target: number) => {
    if (target === logicalIndex) {
      setTimerKey(value => value + 1);
      return;
    }
    if (sliding) {
      setSliding(false);
      setTransitionEnabled(false);
      setPhysicalIndex(target + 1);
      setTimerKey(value => value + 1);
      setAnnouncement(`Showing ${slides[target].title}, slide ${target + 1} of ${count}`);
      requestAnimationFrame(() => requestAnimationFrame(() => setTransitionEnabled(true)));
      return;
    }
    if (target === (logicalIndex + 1) % count) {
      move(1);
      return;
    }
    if (target === (logicalIndex - 1 + count) % count) {
      move(-1);
      return;
    }
    setTransitionEnabled(false);
    setPhysicalIndex(target + 1);
    setTimerKey(value => value + 1);
    setAnnouncement(`Showing ${slides[target].title}, slide ${target + 1} of ${count}`);
    requestAnimationFrame(() => requestAnimationFrame(() => setTransitionEnabled(true)));
  };

  const finishSlide = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    if (physicalIndex === 0 || physicalIndex === count + 1) {
      setTransitionEnabled(false);
      setPhysicalIndex(physicalIndex === 0 ? count : 1);
      requestAnimationFrame(() => requestAnimationFrame(() => setTransitionEnabled(true)));
    }
    setSliding(false);
  };

  const activeSlide = slides[logicalIndex] ?? slides[0];
  if (!activeSlide) return null;

  return (
    <section
      className="store-hero-carousel editorial-hero relative w-full overflow-hidden"
      aria-label="Featured stories"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      onTouchStart={event => {
        touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchEnd={event => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start || count < 2) return;
        const dx = event.changedTouches[0].clientX - start.x;
        const dy = event.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      }}
    >
      <div
        className={`store-hero-track${transitionEnabled && !reducedMotion ? ' is-animated' : ''}`}
        style={{ transform: `translateX(-${physicalIndex * 100}%)` }}
        onTransitionEnd={finishSlide}
      >
        {panels.map((slide, panelIndex) => {
          const isActive = panelIndex === physicalIndex;
          const isPrimaryPanel = panelIndex === 1 || (count === 1 && panelIndex === 0);
          return (
            <div key={`${slide.id}-${panelIndex}`} className={`store-hero-panel${isActive ? ' is-active' : ''}`} aria-hidden={!isActive}>
              <div className="store-hero-photo">
                <picture>
                  <source media="(max-width: 767px)" srcSet={slide.mobileImageUrl || slide.imageUrl} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={slide.imageUrl} alt="" fetchPriority={isPrimaryPanel ? 'high' : 'auto'} />
                </picture>
              </div>
            </div>
          );
        })}
      </div>
      <div className="store-hero-overlay">
        <div key={`${activeSlide.id}-${logicalIndex}`} className="store-hero-carousel-copy is-revealing">
          <div className="store-hero-tags store-hero-reveal-tags">
            <CategoryOfferBadge label={activeSlide.tag || 'THE HOME & LIFESTYLE EDIT'} />
          </div>
          <HeroRevealTitle as="h1" id="home-title" text={activeSlide.title} />
          {activeSlide.description && <p className="store-hero-description store-hero-reveal-desc">{activeSlide.description}</p>}
          {activeSlide.pricePaise !== null && (
            <p className="store-hero-price store-hero-reveal-price">
              <span className="store-price-amount">{rupees(activeSlide.pricePaise)}</span>
            </p>
          )}
          <Link className="store-home-cta btn-primary-gradient store-hero-reveal-cta" href={activeSlide.ctaHref}>
            {activeSlide.ctaLabel} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
      {count > 1 && (
        <div className="store-hero-dots" aria-label="Choose hero slide">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show ${item.title}`}
              aria-current={logicalIndex === index ? 'true' : undefined}
              onClick={() => select(index)}
            />
          ))}
        </div>
      )}
      <span className="sr-only" role="status">{announcement}</span>
    </section>
  );
}
