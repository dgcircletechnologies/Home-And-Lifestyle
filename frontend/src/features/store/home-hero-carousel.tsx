'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EditorialHeading } from '../../components/editorial-heading';
import { CategoryOfferBadge, StorePrice } from './storefront-ui';
import { productHref, type StoreProduct } from './catalog';

const IMAGE_BEAT_MS = 2500;
const VIDEO_SLIDE_MS = 5000;

export function HeroRevealTitle({
  text,
  as: Tag,
  id,
}: {
  text: string;
  as: 'h1' | 'div';
  id?: string;
}) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return (
    <Tag id={id} className="store-hero-title">
      {words.map((word, index) => {
        const isLast = words.length > 1 && index === words.length - 1;
        const delay = 240 + Math.min(index * 90, 540);
        return (
          <span key={`${index}-${word}`}>
            {index > 0 && ' '}
            <span className="store-hero-word-mask">
              <span
                className={`store-hero-word font-bold ${isLast ? 'italic' : 'not-italic'}`}
                style={{ '--word-delay': `${delay}ms` } as React.CSSProperties}
              >
                {word}
              </span>
            </span>
          </span>
        );
      })}
    </Tag>
  );
}

export function HomeHeroCarousel({ products }: { products: StoreProduct[] }) {
  const slides = useMemo(() => products.filter(product => product.primaryImage?.url ?? product.image?.url), [products]);
  const count = slides.length;
  // Edge clones let the track finish moving in either direction before resetting its position.
  const panels = count > 1 ? [slides[count - 1], ...slides, slides[0]] : slides;
  const [physicalIndex, setPhysicalIndex] = useState(count > 1 ? 1 : 0);
  const [step, setStep] = useState<0 | 1>(0);
  const [outgoingSecondary, setOutgoingSecondary] = useState<number | null>(null);
  const [sliding, setSliding] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const remainingMs = useRef(IMAGE_BEAT_MS);
  const logicalIndex = count > 1 ? (physicalIndex - 1 + count) % count : 0;
  const activeVideoUrl = slides[logicalIndex]?.videoUrl?.trim();

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReducedMotion(media.matches);
      if (media.matches) {
        setTransitionEnabled(false);
        setSliding(false);
        setOutgoingSecondary(null);
        setPhysicalIndex(current => count > 1 && current === count + 1 ? 1 : current === 0 && count > 1 ? count : current);
      } else setTransitionEnabled(true);
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [count]);

  const move = useCallback((direction: 1 | -1) => {
    if (sliding || !count) return;
    const next = (logicalIndex + direction + count) % count;
    setAnnouncement(`Showing ${slides[next].name}, slide ${next + 1} of ${count}`);
    setTimerKey(value => value + 1);
    if (count === 1) { setStep(0); return; }
    if (reducedMotion) {
      setTransitionEnabled(false);
      setPhysicalIndex(next + 1);
      setStep(0);
      setOutgoingSecondary(null);
      return;
    }
    setOutgoingSecondary(step === 1 ? physicalIndex : null);
    setStep(0);
    setTransitionEnabled(true);
    setSliding(true);
    setPhysicalIndex(value => value + direction);
  }, [count, logicalIndex, physicalIndex, reducedMotion, slides, sliding, step]);

  useEffect(() => { remainingMs.current = activeVideoUrl ? VIDEO_SLIDE_MS : IMAGE_BEAT_MS; }, [activeVideoUrl, logicalIndex, reducedMotion, step, timerKey]);

  useEffect(() => {
    if (hovered || focused || reducedMotion || sliding || !count || (count === 1 && !activeVideoUrl && !slides[0].secondaryImage?.url)) return;
    const startedAt = performance.now();
    const timer = window.setTimeout(() => {
      if (!activeVideoUrl && step === 0 && slides[logicalIndex].secondaryImage?.url) setStep(1);
      else move(1);
    }, remainingMs.current);
    return () => { window.clearTimeout(timer); remainingMs.current = Math.max(0, remainingMs.current - (performance.now() - startedAt)); };
  }, [activeVideoUrl, count, focused, hovered, logicalIndex, move, reducedMotion, slides, sliding, step, timerKey]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    return () => { video.pause(); video.currentTime = 0; };
  }, [physicalIndex, reducedMotion, sliding, timerKey]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (hovered || focused) video.pause();
    else void video.play().catch(() => undefined);
  }, [focused, hovered, physicalIndex, reducedMotion, sliding, timerKey]);

  const select = (target: number) => {
    if (target === logicalIndex) { setStep(0); setTimerKey(value => value + 1); return; }
    if (sliding) {
      setSliding(false);
      setTransitionEnabled(false);
      setPhysicalIndex(target + 1);
      setStep(0);
      setOutgoingSecondary(null);
      setTimerKey(value => value + 1);
      setAnnouncement(`Showing ${slides[target].name}, slide ${target + 1} of ${count}`);
      requestAnimationFrame(() => requestAnimationFrame(() => setTransitionEnabled(true)));
      return;
    }
    if (target === (logicalIndex + 1) % count) { move(1); return; }
    if (target === (logicalIndex - 1 + count) % count) { move(-1); return; }
    setTransitionEnabled(false);
    setPhysicalIndex(target + 1);
    setStep(0);
    setOutgoingSecondary(null);
    setTimerKey(value => value + 1);
    setAnnouncement(`Showing ${slides[target].name}, slide ${target + 1} of ${count}`);
    requestAnimationFrame(() => requestAnimationFrame(() => setTransitionEnabled(true)));
  };

  const finishSlide = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    setOutgoingSecondary(null);
    if (physicalIndex === 0 || physicalIndex === count + 1) {
      setTransitionEnabled(false);
      setPhysicalIndex(physicalIndex === 0 ? count : 1);
      requestAnimationFrame(() => requestAnimationFrame(() => setTransitionEnabled(true)));
    }
    setSliding(false);
  };

  if (!count) return <section className="store-hero-fallback relative w-full overflow-hidden" aria-labelledby="home-title"><div className="store-hero-panel"><div className="store-hero-overlay"><div className="store-hero-carousel-copy"><CategoryOfferBadge label="THE HOME & LIFESTYLE EDIT"/><EditorialHeading as="h1" id="home-title" className="store-hero-title" text="A little more you in every room."/><p className="store-hero-description">Color, character, and useful details for the spaces you make your own.</p><Link className="store-home-cta btn-primary-gradient" href="/shop">Shop Now <ArrowRight size={16}/></Link></div></div><div className="store-hero-photo"><Image src="/images/home-hero-placeholder.png" alt="A sunlit living room with a sculptural lamp, cushions, and a ceramic vase" fill priority sizes="100vw"/></div></div></section>;

  const activeProduct = slides[logicalIndex];

  return <section className="store-hero-carousel relative w-full overflow-hidden" aria-label="Featured products" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }} onTouchStart={event => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchEnd={event => { const start = touchStart.current; touchStart.current = null; if (!start) return; const dx = event.changedTouches[0].clientX - start.x; const dy = event.changedTouches[0].clientY - start.y; if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1); }}>
    <div className={`store-hero-track${transitionEnabled && !reducedMotion ? ' is-animated' : ''}`} style={{ transform: `translateX(-${physicalIndex * 100}%)` }} onTransitionEnd={finishSlide}>
      {panels.map((product, panelIndex) => {
        const primary = product.primaryImage ?? product.image;
        const isActive = panelIndex === physicalIndex;
        const secondaryVisible = product.secondaryImage?.url && ((isActive && step === 1) || outgoingSecondary === panelIndex);
        return <div key={`${product.id}-${panelIndex}`} className={`store-hero-panel${isActive ? ' is-active' : ''}`} aria-hidden={!isActive}>
          <div className="store-hero-photo">{product.videoUrl?.trim() && isActive && !sliding && !reducedMotion ? <video ref={videoRef} src={product.videoUrl.trim()} poster={primary!.url} autoPlay muted loop playsInline preload="metadata" aria-label={`${product.name} video`}/> : <><Image src={primary!.url} alt="" fill priority={panelIndex === 1 || (count === 1 && panelIndex === 0)} loading={panelIndex === 1 || (count === 1 && panelIndex === 0) ? 'eager' : 'lazy'} sizes="100vw" className="store-hero-primary"/>{!product.videoUrl?.trim() && product.secondaryImage?.url && <Image src={product.secondaryImage.url} alt="" fill loading="lazy" sizes="100vw" className={`store-hero-secondary${secondaryVisible ? ' is-visible' : ''}`}/>}</>}</div>
        </div>;
      })}
    </div>
    {activeProduct && (
      <div className="store-hero-overlay">
        <div key={`${activeProduct.id}-${logicalIndex}`} className="store-hero-carousel-copy is-revealing">
          <div className="store-hero-tags store-hero-reveal-tags" aria-label="Product tags">
            {(activeProduct.tags?.length ? activeProduct.tags.slice(0, 2) : ['NEW']).map(tag => <CategoryOfferBadge key={tag} label={tag} />)}
          </div>
          <HeroRevealTitle as="h1" id="home-title" text={activeProduct.name}/>
          <p className="store-hero-description store-hero-reveal-desc">{activeProduct.description}</p>
          {activeProduct.minPricePaise !== null && (
            <p className="store-hero-price store-hero-reveal-price">
              <StorePrice pricePaise={activeProduct.minPricePaise} compareAtPricePaise={activeProduct.compareAtPricePaise} startsFrom={activeProduct.variantCount > 1} variant="hero"/>
            </p>
          )}
          <Link className="store-home-cta btn-primary-gradient store-hero-reveal-cta" href={productHref(activeProduct)}>Shop Now <ArrowRight size={16}/></Link>
        </div>
      </div>
    )}
    {count > 1 && <div className="store-hero-dots" aria-label="Choose featured product">{slides.map((product, position) => <button key={product.id} type="button" aria-label={`Show ${product.name}`} aria-current={position === logicalIndex ? 'true' : undefined} onClick={() => select(position)}/>)}</div>}
    <span className="sr-only" role="status">{announcement}</span>
  </section>;
}
