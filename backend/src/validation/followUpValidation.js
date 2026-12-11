import { z } from 'zod';

export const createFollowUpSchema = z.object({
  date: z
    .string({ required_error: 'Follow-up date is required' })
    .or(z.date())
    .transform((val) => new Date(val))
    .refine((d) => !Number.isNaN(d.getTime()), 'Invalid follow-up date'),
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Follow-up title is required')
    .max(160, 'Title cannot exceed 160 characters'),
  notes: z.string().trim().max(5000).optional().default(''),
  completed: z.boolean().optional().default(false),
});

export const updateFollowUpSchema = z.object({
  date: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val))
    .refine((d) => !Number.isNaN(d.getTime()), 'Invalid follow-up date')
    .optional(),
  title: z
    .string()
    .trim()
    .min(1, 'Follow-up title is required')
    .max(160, 'Title cannot exceed 160 characters')
    .optional(),
  notes: z.string().trim().max(5000).optional(),
  completed: z.boolean().optional(),
});
