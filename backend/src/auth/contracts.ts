import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
export const canonicalEmail = (email: string) => email.trim().toLowerCase();
export const emailSchema = z.string().trim().max(254).pipe(z.email());
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(256) }).strict();
export const registerSchema = loginSchema.extend({ name: z.string().trim().min(1).max(100), password: z.string().max(256).refine(value => Array.from(value).length >= 8 && Array.from(value).length <= 128, 'Use 8–128 characters.') });
export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(100),
  phone: z.union([
    z.literal(''),
    z.null(),
    z.string().trim().regex(/^(?:\+91[\s-]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
  ]).optional(),
  gender: z.union([
    z.literal(''),
    z.null(),
    z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']),
  ]).optional(),
  dateOfBirth: z.union([
    z.literal(''),
    z.null(),
    z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date (YYYY-MM-DD).').refine(value => {
      const parsed = new Date(`${value}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return false;
      return parsed <= new Date() && parsed >= new Date('1900-01-01T00:00:00.000Z');
    }, 'Enter a valid date of birth.'),
  ]).optional(),
}).strict();
export const emailBody = z.object({ email: emailSchema }).strict();
export const tokenBody = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict();
export function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    const { fieldErrors, formErrors } = z.flattenError(result.error);
    throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please check the submitted fields.', fields: { ...fieldErrors, ...(formErrors.length ? { _form: formErrors } : {}) } });
  }
  return result.data;
}
