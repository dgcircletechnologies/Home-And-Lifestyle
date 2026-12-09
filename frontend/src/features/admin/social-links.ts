import { api } from '../../lib/api';

export const SOCIAL_PLATFORMS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'twitter', label: 'X (Twitter)' },
  { value: 'pinterest', label: 'Pinterest' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'whatsapp', label: 'WhatsApp' },
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]['value'];

export type SocialLinkItem = {
  id: string;
  platform: SocialPlatform;
  url: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateSocialLinkPayload = {
  platform: SocialPlatform;
  url: string;
  isActive: boolean;
  sortOrder: number;
};

export type UpdateSocialLinkPayload = Partial<CreateSocialLinkPayload>;

const base = 'admin/social-links';

export const socialLinksAdminService = {
  list: () => api<SocialLinkItem[]>(base),
  create: (body: CreateSocialLinkPayload) =>
    api<SocialLinkItem>(base, { method: 'POST', body }),
  update: (id: string, body: UpdateSocialLinkPayload) =>
    api<SocialLinkItem>(`${base}/${id}`, { method: 'PATCH', body }),
  remove: (id: string) =>
    api<{ ok: true; id: string }>(`${base}/${id}`, { method: 'DELETE' }),
};

export function platformLabel(platform: string): string {
  return SOCIAL_PLATFORMS.find((item) => item.value === platform)?.label ?? platform;
}
