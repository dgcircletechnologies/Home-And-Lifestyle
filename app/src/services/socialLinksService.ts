import { apiClient } from './apiClient';

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'twitter'
  | 'pinterest'
  | 'linkedin'
  | 'whatsapp';

export type PublicSocialLink = {
  id: string;
  platform: SocialPlatform;
  url: string;
  sortOrder: number;
};

const CACHE_TTL_MS = 5 * 60 * 1000;

let cachedLinks: PublicSocialLink[] | null = null;
let cachedAt = 0;
let inflightRequest: Promise<PublicSocialLink[]> | null = null;

export async function getSocialLinks(forceRefresh = false): Promise<PublicSocialLink[]> {
  const now = Date.now();
  if (!forceRefresh && cachedLinks !== null && now - cachedAt < CACHE_TTL_MS) {
    return cachedLinks;
  }
  if (!forceRefresh && inflightRequest) {
    return inflightRequest;
  }

  inflightRequest = apiClient<PublicSocialLink[]>('social-links', { auth: false })
    .then((data) => {
      const list = Array.isArray(data) ? data : [];
      cachedLinks = list;
      cachedAt = Date.now();
      return list;
    })
    .finally(() => {
      inflightRequest = null;
    });

  return inflightRequest;
}

export const socialLinksService = {
  getActive: getSocialLinks,
  clearCache: () => {
    cachedLinks = null;
    cachedAt = 0;
  },
};
