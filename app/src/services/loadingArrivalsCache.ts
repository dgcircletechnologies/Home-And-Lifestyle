import AsyncStorage from '@react-native-async-storage/async-storage';

export const LOADING_ARRIVALS_STORAGE_KEY = 'hl_loading_arrival_images_v1';

type ImageBearingProduct = {
  primaryImage?: { url: string } | null;
  image?: { url: string } | null;
};

function isRemoteUrl(value: unknown): value is string {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

export async function readCachedArrivalImages(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(LOADING_ARRIVALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRemoteUrl).slice(0, 3);
  } catch {
    return [];
  }
}

export async function saveCachedArrivalImages(products: ImageBearingProduct[]): Promise<void> {
  if (!Array.isArray(products)) return;
  try {
    const seen = new Set<string>();
    const urls: string[] = [];
    for (const product of products) {
      const url = product.primaryImage?.url ?? product.image?.url;
      if (isRemoteUrl(url) && !seen.has(url)) {
        seen.add(url);
        urls.push(url);
        if (urls.length === 3) break;
      }
    }
    if (urls.length > 0) {
      await AsyncStorage.setItem(LOADING_ARRIVALS_STORAGE_KEY, JSON.stringify(urls));
    }
  } catch {
    // Ignore storage errors.
  }
}
