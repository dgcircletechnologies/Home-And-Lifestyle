import { z } from 'zod';

export const uuidSchema = z.string().uuid();

export const returnReasonValues = [
  'DAMAGED_IN_TRANSIT',
  'DEFECTIVE',
  'WRONG_ITEM',
  'SIZE_OR_COLOR_MISMATCH',
  'NOT_AS_EXPECTED',
  'OTHER',
] as const;

export const returnResolutionValues = ['REFUND', 'REPLACEMENT'] as const;

export const returnStatusValues = [
  'REQUESTED',
  'APPROVED',
  'PICKUP_SCHEDULED',
  'ITEM_RECEIVED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
] as const;

export const createReturnSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            orderItemId: uuidSchema,
            quantity: z.number().int().min(1).max(1000),
          })
          .strict(),
      )
      .min(1, 'Select at least one item to return.')
      .max(100),
    reason: z.enum(returnReasonValues),
    description: z.string().trim().max(1500).optional(),
    preferredResolution: z.enum(returnResolutionValues).default('REFUND'),
    images: z.array(z.string().trim().url().max(500)).max(5).optional(),
  })
  .strict()
  .refine(
    val => val.reason !== 'OTHER' || (val.description && val.description.trim().length >= 3),
    { message: 'Please provide details when selecting Other as the return reason.', path: ['description'] },
  );

export const adminReturnsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(['ALL', ...returnStatusValues]).optional().default('ALL'),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export const updateReturnStatusSchema = z
  .object({
    status: z.enum(['APPROVED', 'PICKUP_SCHEDULED', 'ITEM_RECEIVED', 'COMPLETED', 'REJECTED']),
    adminNote: z.string().trim().max(1000).optional(),
    pickupDate: z.coerce.date().optional(),
    restockItems: z.boolean().optional().default(false),
    refundReference: z.string().trim().max(120).optional(),
  })
  .strict();

export type CreateReturnInput = z.infer<typeof createReturnSchema>;
export type AdminReturnsQuery = z.infer<typeof adminReturnsQuerySchema>;
export type UpdateReturnStatusInput = z.infer<typeof updateReturnStatusSchema>;
