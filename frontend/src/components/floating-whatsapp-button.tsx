'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useStoreConfig } from '../features/store/use-store-config';
import { useSocialLinks } from '../features/store/use-social-links';

const STORAGE_KEY = 'hl_whatsapp_btn_pos_v1';
const DRAG_THRESHOLD_PX = 6;

type Position = { x: number; y: number };

export function parseValidWhatsappUrl(raw: string | null | undefined): string | null {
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

function hasMobileFixedBottomBar(pathname: string): boolean {
  if (typeof document !== 'undefined') {
    if (document.querySelector('.shop-bottom-bar, .store-pdp-mobile-bar')) return true;
  }
  return (
    pathname === '/shop' ||
    pathname.startsWith('/categories/') ||
    pathname.startsWith('/collections/') ||
    pathname.startsWith('/products/')
  );
}

function clampToViewport(
  x: number,
  y: number,
  btnSize: number,
  mobileBottomBar: boolean,
): Position {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
  const isMobile = vw < 768;
  const edgePad = isMobile ? 16 : 24;
  const topPad = isMobile ? 72 : 84;
  const bottomPad = isMobile && mobileBottomBar ? 76 : edgePad;

  const minX = edgePad;
  const maxX = Math.max(minX, vw - btnSize - edgePad);
  const minY = topPad;
  const maxY = Math.max(minY, vh - btnSize - bottomPad);

  return {
    x: Math.round(Math.min(Math.max(x, minX), maxX)),
    y: Math.round(Math.min(Math.max(y, minY), maxY)),
  };
}

export function FloatingWhatsappButton() {
  const pathname = usePathname();
  const storeConfig = useStoreConfig();
  const socialLinks = useSocialLinks();
  const socialWhatsapp = socialLinks.find((item) => item.platform === 'whatsapp')?.url;
  const whatsappUrl =
    parseValidWhatsappUrl(storeConfig?.whatsappUrl) ??
    parseValidWhatsappUrl(socialWhatsapp);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [pos, setPos] = useState<Position | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dragState = useRef<{
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    startLeft: number;
    startTop: number;
    btnSize: number;
    moved: boolean;
  }>({
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startLeft: 0,
    startTop: 0,
    btnSize: 56,
    moved: false,
  });

  const suppressNextClick = useRef(false);

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const mobileBottomBar = hasMobileFixedBottomBar(pathname);

  const getBtnSize = useCallback(() => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      if (rect.width > 0) return rect.width;
    }
    return typeof window !== 'undefined' && window.innerWidth < 768 ? 48 : 56;
  }, []);

  // Restore saved position and re-clamp on viewport/route changes.
  useEffect(() => {
    if (!whatsappUrl || isAdminRoute) return;
    const rafId = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<Position>;
        if (typeof parsed.x === 'number' && Number.isFinite(parsed.x) && typeof parsed.y === 'number' && Number.isFinite(parsed.y)) {
          const clamped = clampToViewport(parsed.x, parsed.y, getBtnSize(), mobileBottomBar);
          setPos(clamped);
        }
      } catch {
        // Ignore storage errors in private browsing.
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [whatsappUrl, isAdminRoute, getBtnSize, mobileBottomBar]);

  useEffect(() => {
    if (!whatsappUrl || isAdminRoute) return;
    const handleResize = () => {
      setPos((prev) => {
        if (!prev) return prev;
        return clampToViewport(prev.x, prev.y, getBtnSize(), hasMobileFixedBottomBar(pathname));
      });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [whatsappUrl, isAdminRoute, getBtnSize, pathname]);

  if (!whatsappUrl || isAdminRoute) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = buttonRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    dragState.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startLeft: rect.left,
      startTop: rect.top,
      btnSize: rect.width || (window.innerWidth < 768 ? 48 : 56),
      moved: false,
    };
    suppressNextClick.current = false;

    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable.
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragState.current;
    if (state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startClientX;
    const dy = e.clientY - state.startClientY;
    const distance = Math.hypot(dx, dy);

    if (!state.moved && distance > DRAG_THRESHOLD_PX) {
      state.moved = true;
      suppressNextClick.current = true;
      setIsDragging(true);
    }

    if (state.moved) {
      const next = clampToViewport(
        state.startLeft + dx,
        state.startTop + dy,
        state.btnSize,
        mobileBottomBar,
      );
      setPos(next);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragState.current;
    if (state.pointerId !== e.pointerId) return;

    const el = buttonRef.current;
    if (el) {
      try {
        if (el.hasPointerCapture(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors.
      }
    }

    if (state.moved) {
      const dx = e.clientX - state.startClientX;
      const dy = e.clientY - state.startClientY;
      const finalPos = clampToViewport(
        state.startLeft + dx,
        state.startTop + dy,
        state.btnSize,
        mobileBottomBar,
      );
      setPos(finalPos);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(finalPos));
      } catch {
        // Ignore storage errors in private browsing.
      }
    }

    state.pointerId = null;
    setIsDragging(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (suppressNextClick.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressNextClick.current = false;
      return;
    }
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      data-testid="floating-whatsapp-button"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClick={handleClick}
      style={pos ? { left: `${pos.x}px`, top: `${pos.y}px`, right: 'auto', bottom: 'auto' } : undefined}
      className={[
        'floating-whatsapp-btn btn-primary-gradient fixed z-40 flex h-12 w-12 aspect-square shrink-0 items-center justify-center rounded-full p-0 text-white select-none print:hidden md:h-14 md:w-14',
        mobileBottomBar ? 'has-mobile-bottom-bar' : '',
        isDragging ? 'is-dragging cursor-grabbing scale-95' : 'cursor-grab hover:scale-105 active:scale-95',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="floating-whatsapp-visual pointer-events-none flex h-full w-full items-center justify-center">
        <svg
          viewBox="0 0 24 24"
          fill="#FFFFFF"
          aria-hidden="true"
          className="floating-whatsapp-icon pointer-events-none block h-6 w-6 shrink-0 md:h-7 md:w-7"
        >
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 14.13c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.2-4.95-4.39-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.51-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
        </svg>
      </span>
    </button>
  );
}
