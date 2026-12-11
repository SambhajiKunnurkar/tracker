import { z } from 'zod';
import {
  SOURCES,
  WORK_MODES,
  EMPLOYMENT_TYPES,
  STATUSES,
  PRIORITIES,
} from '../config/constants.js';

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    'Job URL must start with http:// or https://'
  )
  .optional()
  .default('');

const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .refine(
    (val) => !val || /^\S+@\S+\.\S+$/.test(val),
    'Please provide a valid recruiter email'
  )
  .optional()
  .default('');

const tagsField = z
  .union([
    z.array(z.string().trim().min(1).max(40)),
    z.string().transform((str) =>
      str
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ])
  .optional()
  .default([]);

export const createApplicationSchema = z.object({
  companyName: z
    .string({ required_error: 'Company name is required' })
    .trim()
    .min(1, 'Company name is required')
    .max(120, 'Company name cannot exceed 120 characters'),
  jobTitle: z
    .string({ required_error: 'Job title is required' })
    .trim()
    .min(1, 'Job title is required')
    .max(140, 'Job title cannot exceed 140 characters'),
  jobUrl: optionalUrl,
  jobId: z.string().trim().max(80).optional().default(''),
  source: z.enum(SOURCES).optional().default('LinkedIn'),
  workMode: z.enum(WORK_MODES).optional().default('Remote'),
  employmentType: z.enum(EMPLOYMENT_TYPES).optional().default('Full Time'),
  location: z.string().trim().max(120).optional().default(''),
  salary: z.string().trim().max(80).optional().default(''),
  appliedDate: z
    .string()
    .or(z.date())
    .optional()
    .transform((val) => (val ? new Date(val) : new Date())),
  currentStatus: z.enum(STATUSES).optional().default('Applied'),
  priority: z.enum(PRIORITIES).optional().default('Medium'),
  recruiterName: z.string().trim().max(100).optional().default(''),
  recruiterEmail: optionalEmail,
  notes: z.string().max(20000).optional().default(''),
  tags: tagsField,
  isPinned: z.boolean().optional().default(false),
  isFavorite: z.boolean().optional().default(false),
});

export const updateApplicationSchema = createApplicationSchema.partial();

export const updateStatusSchema = z.object({
  currentStatus: z.enum(STATUSES, {
    required_error: 'Current status is required',
  }),
});

export const updateNotesSchema = z.object({
  notes: z.string().max(20000, 'Notes cannot exceed 20,000 characters'),
});
