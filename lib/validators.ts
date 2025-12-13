import { z } from 'zod';
import { DEFAULT_MAX_RESULTS, MAX_RESULTS_LIMIT } from '@/lib/constants';

export const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const searchSchema = z.object({
  keyword: z.string().min(1, 'Keyword is required'),
  location_text: z.string().optional(),
  max_results: z.number().int().min(1).max(MAX_RESULTS_LIMIT).default(DEFAULT_MAX_RESULTS)
});

export const settingsSchema = z.object({
  n8n_webhook_url: z
    .string()
    .url('Webhook must be a valid URL')
    .or(z.literal(''))
    .optional()
});
