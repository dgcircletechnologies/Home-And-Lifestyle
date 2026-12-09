import { z } from 'zod';

export const SOCIAL_PLATFORMS = [
  'instagram',
  'facebook',
  'youtube',
  'twitter',
  'pinterest',
  'linkedin',
  'whatsapp',
] as const;

export type SocialPlatformValue = (typeof SOCIAL_PLATFORMS)[number];

export const socialPlatformSchema = z.enum(SOCIAL_PLATFORMS, {
  message: 'Select a supported social platform.',
});

export const socialUrlSchema = z
  .string()
  .trim()
  .min(1, 'Enter a social link URL.')
  .max(500, 'URL must be 500 characters or fewer.')
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }, 'Enter a valid http:// or https:// URL.');

export const socialLinkIdSchema = z.string().uuid('Invalid social link ID.');

export const createSocialLinkSchema = z
  .object({
    platform: socialPlatformSchema,
    url: socialUrlSchema,
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).max(9999).default(0),
  })
  .strict();

export const updateSocialLinkSchema = z
  .object({
    platform: socialPlatformSchema.optional(),
    url: socialUrlSchema.optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update.',
  });

export type CreateSocialLinkInput = z.infer<typeof createSocialLinkSchema>;
export type UpdateSocialLinkInput = z.infer<typeof updateSocialLinkSchema>;
