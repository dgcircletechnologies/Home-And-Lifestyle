'use client';

import { ArrowDown, ArrowUp, Check, ChevronDown, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { heroSlidesService, type AdminHeroSlide } from '../../../features/admin/hero-slides';

const inputClass = 'mt-1.5 block min-h-11 w-full rounded-xl border border-[#D5BCA1] bg-white px-3.5 py-2.5 text-sm text-[#25221F] outline-none focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/15';
const primaryClass = 'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#4C341E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#3A2716] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5E3C] disabled:opacity-50';
const secondaryClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#D5BCA1] bg-white px-4 py-2.5 text-sm font-semibold text-[#25221F] hover:bg-[#EFE5D8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5E3C] disabled:opacity-50';
const iconClass = 'inline-flex size-9 items-center justify-center rounded-lg border border-[#E5D6C4] bg-white text-[#4C341E] hover:border-[#D5BCA1] hover:bg-[#FAF6F1] disabled:opacity-35';
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0, minimumFractionDigits: 0 });
type Draft = { title: string; tag: string; pricePaise: number | null; description: string; ctaLabel: string; ctaHref: string; position: number; isActive: boolean };
const blank: Draft = { title: '', tag: '', pricePaise: null, description: '', ctaLabel: 'Shop Now', ctaHref: '/shop', position: 0, isActive: false };

function ImagePicker({ id, title, hint, preview, aspect, selected, removable, onPick, onRemove }: {
  id: string; title: string; hint: string; preview: string; aspect: string; selected: boolean; removable: boolean;
  onPick: (file: File | null) => void; onRemove: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return <div className="rounded-2xl border border-[#E5D6C4] bg-white p-4">
    <div className="mb-3"><h3 className="text-sm font-semibold text-[#25221F]">{title}</h3><p className="mt-1 text-xs leading-relaxed text-[#887D70]">{hint}</p></div>
    <div className={`relative mx-auto grid w-full max-w-[400px] place-items-center overflow-hidden rounded-xl border border-dashed border-[#D5BCA1] bg-[#FAF6F1] ${aspect}`}>
      {preview ? <img src={preview} alt={`${title} preview`} className="absolute inset-0 size-full object-cover"/> : <div className="grid justify-items-center gap-2 p-5 text-center text-[#8B5E3C]"><ImagePlus size={28} strokeWidth={1.5}/><span className="text-xs font-medium text-[#887D70]">Image preview</span></div>}
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <label htmlFor={id} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5BCA1] bg-white px-3.5 py-2 text-xs font-semibold text-[#25221F] hover:bg-[#EFE5D8] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#8B5E3C]"><ImagePlus size={15}/>{preview ? 'Change Image' : 'Choose Image'}<input ref={input} id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event => onPick(event.target.files?.[0] ?? null)}/></label>
      {removable && <button type="button" onClick={() => { if (input.current) input.current.value = ''; onRemove(); }} className="inline-flex min-h-9 items-center rounded-lg px-2 text-xs font-semibold text-[#8B5E3C] hover:bg-[#FAF6F1]">Remove</button>}
      {selected && <span className="text-xs text-[#887D70]">Ready to save</span>}
    </div>
  </div>;
}

export default function HeroSlidesPage() {
  const [slides, setSlides] = useState<AdminHeroSlide[]>([]);
  const [selected, setSelected] = useState<AdminHeroSlide | null>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(blank);
  const [desktopFile, setDesktopFile] = useState<File | null>(null);
  const [mobileFile, setMobileFile] = useState<File | null>(null);
  const [desktopPreview, setDesktopPreview] = useState('');
  const [mobilePreview, setMobilePreview] = useState('');
  const [clearMobile, setClearMobile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const dialog = useRef<HTMLDivElement>(null);
  const reload = async () => setSlides(await heroSlidesService.list());
  useEffect(() => { void reload().catch(e => setError(e instanceof Error ? e.message : 'Could not load hero slides.')); }, []);
  useEffect(() => () => { if (desktopPreview) URL.revokeObjectURL(desktopPreview); if (mobilePreview) URL.revokeObjectURL(mobilePreview); }, [desktopPreview, mobilePreview]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focus = window.setTimeout(() => dialog.current?.focus(), 30);
    const keydown = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) setOpen(false); };
    window.addEventListener('keydown', keydown);
    return () => { document.body.style.overflow = previous; window.clearTimeout(focus); window.removeEventListener('keydown', keydown); };
  }, [open, busy]);
  const start = (slide: AdminHeroSlide | null) => {
    setSelected(slide);
    setDraft(slide ? { title: slide.title, tag: slide.tag ?? '', pricePaise: slide.pricePaise, description: slide.description ?? '', ctaLabel: slide.ctaLabel, ctaHref: slide.ctaHref, position: slide.position, isActive: slide.isActive } : { ...blank, position: Math.max(-1, ...slides.map(item => item.position)) + 1 });
    setDesktopFile(null); setMobileFile(null); setDesktopPreview(''); setMobilePreview(''); setClearMobile(false); setError(''); setNotice(''); setOpen(true);
  };
  const pick = (kind: 'desktop' | 'mobile', file: File | null) => {
    if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) { setError('Choose a JPEG, PNG, or WebP image up to 5 MB.'); return; }
    const preview = file ? URL.createObjectURL(file) : '';
    if (kind === 'desktop') { setDesktopFile(file); setDesktopPreview(preview); }
    else { setMobileFile(file); setMobilePreview(preview); setClearMobile(false); }
    setError('');
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected && !desktopFile) { setError('Choose a Desktop Image.'); return; }
    setBusy(true); setError('');
    try {
      await heroSlidesService.save({ ...draft, tag: draft.tag.trim() || null, description: draft.description.trim() || null, ...(clearMobile ? { mobileImageUrl: null } : {}) }, desktopFile, mobileFile, selected?.id);
      await reload(); setOpen(false); setNotice('Hero slide saved.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save hero slide.'); }
    finally { setBusy(false); }
  };
  const toggle = async (slide: AdminHeroSlide) => {
    setBusy(true); setError('');
    try { await heroSlidesService.save({ isActive: !slide.isActive }, null, null, slide.id); await reload(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not change slide visibility.'); }
    finally { setBusy(false); }
  };
  const move = async (index: number, direction: -1 | 1) => {
    const next = slides.map(slide => slide.id);
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setBusy(true); setError('');
    try { setSlides(await heroSlidesService.reorder(next)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not reorder slides.'); }
    finally { setBusy(false); }
  };
  const remove = async (slide: AdminHeroSlide) => {
    if (!window.confirm(`Delete “${slide.title}”?`)) return;
    setBusy(true); setError('');
    try { await heroSlidesService.remove(slide.id); await reload(); setNotice('Hero slide deleted.'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not delete hero slide.'); }
    finally { setBusy(false); }
  };
  const desktop = desktopPreview || selected?.imageUrl || '';
  const mobile = clearMobile ? '' : mobilePreview || selected?.mobileImageUrl || '';
  const destination = draft.ctaHref === '/shop' || draft.ctaHref === '/categories' ? draft.ctaHref : 'custom';

  return <div className="hero-admin min-h-full rounded-2xl bg-[#FAF6F1] p-1 sm:p-3">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#8B5E3C]">Homepage · merchandising</p><h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-semibold text-[#25221F]">Hero Slides</h1><p className="mt-1 max-w-2xl text-sm text-[#887D70]">Create the images and stories shoppers see first. When no slide is active, the product hero appears.</p></div>
      <button type="button" onClick={() => start(null)} className={primaryClass}><Plus size={17}/>Create Slide</button>
    </header>
    {error && !open && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && !open && <p role="status" className="mb-4 rounded-xl border border-[#D5BCA1] bg-white p-3 text-sm text-[#4C341E]">{notice}</p>}
    {slides.length ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{slides.map((slide, index) => <article key={slide.id} className="overflow-hidden rounded-2xl border border-[#E5D6C4] bg-white shadow-sm">
      <div className="relative aspect-[2.33] overflow-hidden bg-[#FAF6F1]"><img src={slide.imageUrl} alt="" className="size-full object-cover"/><span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#4C341E] shadow-sm">{slide.mobileImageUrl ? 'Desktop + Mobile' : 'Desktop only'}</span></div>
      <div className="p-4"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate font-[family-name:var(--font-display)] text-2xl font-semibold leading-tight text-[#25221F]">{slide.title}</p><p className="mt-1 text-xs text-[#887D70]">{slide.tag || 'Editorial'}{slide.pricePaise !== null ? ` · ${inr.format(slide.pricePaise / 100)}` : ''}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${slide.isActive ? 'bg-[#E9F4E9] text-[#216137]' : 'bg-[#F1EDE7] text-[#887D70]'}`}>{slide.isActive ? 'Active' : 'Hidden'}</span></div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5D6C4] pt-3"><button type="button" onClick={() => start(slide)} className={iconClass} aria-label={`Edit ${slide.title}`} title="Edit"><Pencil size={16}/></button><button type="button" disabled={busy} onClick={() => void toggle(slide)} className={iconClass} aria-label={`${slide.isActive ? 'Hide' : 'Activate'} ${slide.title}`} title={slide.isActive ? 'Hide' : 'Activate'}><Check size={16}/></button><button type="button" disabled={busy || index === 0} onClick={() => void move(index, -1)} className={iconClass} aria-label={`Move ${slide.title} up`} title="Move up"><ArrowUp size={16}/></button><button type="button" disabled={busy || index === slides.length - 1} onClick={() => void move(index, 1)} className={iconClass} aria-label={`Move ${slide.title} down`} title="Move down"><ArrowDown size={16}/></button><button type="button" disabled={busy} onClick={() => void remove(slide)} className={`${iconClass} ml-auto text-[#A33E34]`} aria-label={`Delete ${slide.title}`} title="Delete"><Trash2 size={16}/></button></div>
      </div>
    </article>)}</div> : <div className="rounded-2xl border border-dashed border-[#D5BCA1] bg-white px-6 py-16 text-center"><ImagePlus className="mx-auto text-[#8B5E3C]" size={32}/><h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#25221F]">Your first hero slide</h2><p className="mt-1 text-sm text-[#887D70]">Add a wide desktop image and an optional mobile crop.</p><button type="button" onClick={() => start(null)} className={`${primaryClass} mt-5`}><Plus size={17}/>Create Slide</button></div>}

    {open && <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#25221F]/65 p-3 backdrop-blur-[3px] sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setOpen(false); }}><div ref={dialog} role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="hero-editor-title" className="mx-auto my-2 w-full max-w-5xl overflow-hidden rounded-2xl border border-[#E5D6C4] bg-[#FAF6F1] shadow-2xl outline-none sm:my-5">
      <div className="flex items-start justify-between gap-3 border-b border-[#E5D6C4] bg-white px-5 py-4 sm:px-7"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#8B5E3C]">Homepage hero</p><h2 id="hero-editor-title" className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#25221F]">{selected ? 'Edit Slide' : 'Create Slide'}</h2><p className="text-sm text-[#887D70]">Preview the desktop and mobile crops before saving.</p></div><button type="button" onClick={() => setOpen(false)} disabled={busy} className={iconClass} aria-label="Close slide editor"><X size={19}/></button></div>
      <form onSubmit={save} className="space-y-6 p-5 sm:p-7">
        <div className="grid gap-4 md:grid-cols-2"><ImagePicker id="hero-desktop-file" title="Desktop Image *" hint="Wide landscape · approximately 2.33:1 · 1920×825 recommended" preview={desktop} aspect="aspect-[2.33]" selected={Boolean(desktopFile)} removable={Boolean(desktopFile)} onPick={file => pick('desktop', file)} onRemove={() => { setDesktopFile(null); setDesktopPreview(''); }}/><ImagePicker id="hero-mobile-file" title="Mobile Image (Optional)" hint="Compact banner · approximately 1.15:1 · 800×692 recommended; desktop image is used when empty" preview={mobile} aspect="aspect-[390/338]" selected={Boolean(mobileFile)} removable={Boolean(mobileFile || selected?.mobileImageUrl) && !clearMobile} onPick={file => pick('mobile', file)} onRemove={() => { setMobileFile(null); setMobilePreview(''); setClearMobile(true); }}/></div>
        <div className="grid gap-4 md:grid-cols-2"><label className="block text-sm font-semibold text-[#25221F]">Slide title *<input required maxLength={160} className={inputClass} value={draft.title} onChange={event => setDraft(value => ({ ...value, title: event.target.value }))}/></label><label className="block text-sm font-semibold text-[#25221F]">Tag badge<input maxLength={40} className={inputClass} placeholder="New Arrival" value={draft.tag} onChange={event => setDraft(value => ({ ...value, tag: event.target.value }))}/></label></div>
        <div className="grid gap-4 md:grid-cols-2"><label className="block text-sm font-semibold text-[#25221F]">Display price (₹)<input type="number" min={1} max={10000000} step={1} className={inputClass} placeholder="Optional" value={draft.pricePaise === null ? '' : draft.pricePaise / 100} onChange={event => setDraft(value => ({ ...value, pricePaise: event.target.value ? Number(event.target.value) * 100 : null }))}/></label><label className="block text-sm font-semibold text-[#25221F]">Sort order<input type="number" min={0} max={10000} className={inputClass} value={draft.position} onChange={event => setDraft(value => ({ ...value, position: Number(event.target.value) }))}/></label></div>
        <label className="block text-sm font-semibold text-[#25221F]">Short description<textarea maxLength={500} rows={2} className={inputClass} value={draft.description} onChange={event => setDraft(value => ({ ...value, description: event.target.value }))}/></label>
        <div className="grid gap-4 md:grid-cols-2"><label className="block text-sm font-semibold text-[#25221F]">Button label<input required maxLength={60} className={inputClass} value={draft.ctaLabel} onChange={event => setDraft(value => ({ ...value, ctaLabel: event.target.value }))}/></label><div><label htmlFor="hero-destination" className="block text-sm font-semibold text-[#25221F]">Button destination</label><div className="relative"><select id="hero-destination" value={destination} onChange={event => setDraft(value => ({ ...value, ctaHref: event.target.value === 'custom' ? '' : event.target.value }))} className={`${inputClass} appearance-none pr-10`}><option value="/shop">Shop All</option><option value="/categories">Categories</option><option value="custom">Custom storefront path</option></select><ChevronDown aria-hidden="true" size={17} className="pointer-events-none absolute right-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[#8B5E3C]"/></div>{destination === 'custom' && <input required aria-label="Custom storefront path" pattern="/.*" maxLength={500} className={inputClass} placeholder="/products/product-slug" value={draft.ctaHref} onChange={event => setDraft(value => ({ ...value, ctaHref: event.target.value }))}/>}</div></div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E5D6C4] bg-white px-4 py-3"><div><p className="text-sm font-semibold text-[#25221F]">Active / Published</p><p className="text-xs text-[#887D70]">Show this slide on the storefront</p></div><button type="button" role="switch" aria-checked={draft.isActive} aria-label="Active / Published" onClick={() => setDraft(value => ({ ...value, isActive: !value.isActive }))} className={`relative h-7 w-12 rounded-full transition-colors ${draft.isActive ? 'bg-[#8B5E3C]' : 'bg-[#D5BCA1]'}`}><span className={`absolute left-1 top-1 size-5 rounded-full bg-white shadow-sm transition-transform ${draft.isActive ? 'translate-x-5' : ''}`}/></button></div>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="flex flex-col-reverse gap-2 border-t border-[#E5D6C4] pt-5 sm:flex-row sm:justify-end"><button type="button" disabled={busy} onClick={() => setOpen(false)} className={secondaryClass}>Cancel</button><button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Saving…' : selected ? 'Save Slide' : 'Create Slide'}</button></div>
      </form>
    </div></div>}
  </div>;
}
