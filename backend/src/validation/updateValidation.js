import { z } from 'zod';
import { STATUSES } from '../config/constants.js';

const ratingSchema = z
  .union([z.number().int().min(1).max(5), z.null(), z.literal('')])
  .optional()
  .transform((val) => (val === '' || val === undefined ? null : val));

export const createUpdateSchema = z.object({
  date: z
    .string({ required_error: 'Date is required' })
    .or(z.date())
    .transform((val) => new Date(val))
    .refine((d) => !Number.isNaN(d.getTime()), 'Invalid update date'),
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Update title is required')
    .max(160, 'Title cannot exceed 160 characters'),
  description: z.string().trim().max(5000).optional().default(''),
  currentStatus: z.enum(STATUSES, {
    required_error: 'Status is required',
  }),
  interviewerName: z.string().trim().max(120).optional().default(''),
  rating: ratingSchema,
  notes: z.string().trim().max(5000).optional().default(''),
  syncApplicationStatus: z.boolean().optional().default(true),
});

export const editUpdateSchema = createUpdateSchema.partial();
