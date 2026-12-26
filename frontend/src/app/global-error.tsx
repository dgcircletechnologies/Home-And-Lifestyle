'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  const button: React.CSSProperties = { minHeight: 48, flex: 1, borderRadius: 999, padding: '12px 20px', fontSize: 15, fontWeight: 700, cursor: 'pointer' };
  return (
    <html lang="en-IN">
      <head><title>Something Went Wrong | Home &amp; Lifestyle</title></head>
      <body style={{ margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, boxSizing: 'border-box', background: '#FAF6F1', color: '#25221F', fontFamily: 'Arial, sans-serif' }}>
        <main style={{ boxSizing: 'border-box', width: '100%', maxWidth: 512, border: '1px solid #E5D6C4', borderRadius: 24, background: '#fff', padding: '40px 28px', textAlign: 'center', boxShadow: '0 12px 40px rgba(37,34,31,0.07)' }}>
          <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, margin: '0 auto 20px', border: '1px solid #F3D1CE', borderRadius: 16, background: '#FFF1F0', color: '#E5484D', fontSize: 28 }}>!</div>
          <div style={{ color: '#8B5E3C', fontSize: 11, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Unexpected error</div>
          <h1 style={{ margin: '10px 0 14px', fontFamily: 'Georgia, serif', fontSize: 'clamp(34px, 8vw, 46px)', lineHeight: 1.12 }}>Something Went <em style={{ color: '#8B5E3C' }}>Wrong</em></h1>
          <p style={{ margin: '0 auto 26px', maxWidth: 390, color: '#625A52', fontSize: 15, lineHeight: 1.7 }}>We had trouble opening the site. Please try again or reload the home page.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" onClick={reset} style={{ ...button, color: 'white', border: 0, background: 'linear-gradient(120deg,#8B5E3C,#A95C3D 55%,#B84A39)' }}>Try Again</button>
            <button type="button" onClick={() => { window.location.href = '/'; }} style={{ ...button, color: '#25221F', border: '1px solid #D5BCA1', background: '#F4EFE6' }}>Reload Home</button>
          </div>
        </main>
      </body>
    </html>
  );
}
