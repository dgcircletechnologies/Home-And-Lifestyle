export const LOADING_ARRIVALS_STORAGE_KEY = 'hl_loading_arrival_images_v1';

export const FALLBACK_LOADING_IMAGES = [
  '/images/loading/arrival-1.png',
  '/images/loading/arrival-2.png',
  '/images/loading/arrival-3.png',
] as const;

type ImageBearingProduct = {
  primaryImage?: { url: string } | null;
  image?: { url: string } | null;
};

function isUsableUrl(value: unknown): value is string {
  return typeof value === 'string' && /^(https?:\/\/|\/)/i.test(value.trim());
}

export function readCachedArrivalImages(): [string, string, string] {
  if (typeof window === 'undefined') {
    return [...FALLBACK_LOADING_IMAGES];
  }
  try {
    const raw = window.localStorage.getItem(LOADING_ARRIVALS_STORAGE_KEY);
    if (!raw) return [...FALLBACK_LOADING_IMAGES];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...FALLBACK_LOADING_IMAGES];
    const urls = parsed.filter(isUsableUrl).slice(0, 3);
    return [
      urls[0] ?? FALLBACK_LOADING_IMAGES[0],
      urls[1] ?? FALLBACK_LOADING_IMAGES[1],
      urls[2] ?? FALLBACK_LOADING_IMAGES[2],
    ];
  } catch {
    return [...FALLBACK_LOADING_IMAGES];
  }
}

export function saveCachedArrivalImages(products: ImageBearingProduct[]): void {
  if (typeof window === 'undefined' || !Array.isArray(products)) return;
  try {
    const seen = new Set<string>();
    const urls: string[] = [];
    for (const product of products) {
      const url = product.primaryImage?.url ?? product.image?.url;
      if (isUsableUrl(url) && !seen.has(url)) {
        seen.add(url);
        urls.push(url);
        if (urls.length === 3) break;
      }
    }
    if (urls.length > 0) {
      window.localStorage.setItem(LOADING_ARRIVALS_STORAGE_KEY, JSON.stringify(urls));
    }
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}
