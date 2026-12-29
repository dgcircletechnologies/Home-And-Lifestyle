import { api } from '../../lib/api';

export type AdminHeroSlide = {
  id: string; title: string; tag: string | null; pricePaise: number | null; description: string | null; imageUrl: string; mobileImageUrl: string | null;
  ctaLabel: string; ctaHref: string; position: number; isActive: boolean;
};

export const heroSlidesService = {
  list: () => api<AdminHeroSlide[]>('admin/hero-slides'),
  save: (payload: Record<string, unknown>, desktopImage: File | null, mobileImage: File | null, id?: string) => {
    const form = new FormData();
    form.set('payload', JSON.stringify(payload));
    if (desktopImage) form.set('desktopImage', desktopImage);
    if (mobileImage) form.set('mobileImage', mobileImage);
    return api<AdminHeroSlide>(id ? `admin/hero-slides/${id}` : 'admin/hero-slides', { method: id ? 'PATCH' : 'POST', body: form, timeoutMs: 90000 });
  },
  remove: (id: string) => api<{ deleted: true }>(`admin/hero-slides/${id}`, { method: 'DELETE' }),
  reorder: (ids: string[]) => api<AdminHeroSlide[]>('admin/hero-slides/reorder', { method: 'PUT', body: { ids } }),
};
