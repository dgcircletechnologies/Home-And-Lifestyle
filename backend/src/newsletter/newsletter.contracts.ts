import { z } from 'zod';

export const subscribeNewsletterSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, 'Enter your email address.')
      .max(320, 'Email address is too long.')
      .email('Enter a valid email address.'),
    source: z
      .enum(['web', 'app'])
      .optional()
      .default('web'),
  })
  .strict();

export const unsubscribeTokenSchema = z
  .string()
  .trim()
  .uuid('Invalid or expired unsubscribe link.');

export type SubscribeNewsletterInput = z.infer<typeof subscribeNewsletterSchema>;
